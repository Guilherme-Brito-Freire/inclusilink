import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/job_api_service.dart';
import 'package:inclusilink_mobile/core/services/job_application_manager.dart';
import 'package:inclusilink_mobile/core/services/location_distance_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/core/widgets/skeletons/shimmer_skeletons.dart';
import 'package:inclusilink_mobile/features/data/mocks/job_opportunities_mock.dart';
import 'package:inclusilink_mobile/features/data/models/job_opportunity_model.dart';
import 'package:inclusilink_mobile/features/presentation/pages/job_details_page.dart';
import 'package:inclusilink_mobile/features/presentation/widgets/job_list_tile.dart';
import 'package:latlong2/latlong.dart';

class ExplorePage extends StatefulWidget {
  const ExplorePage({super.key});

  @override
  State<ExplorePage> createState() => _ExplorePageState();
}

class _ExplorePageState extends State<ExplorePage>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  final TextEditingController _searchController = TextEditingController();
  String _selectedFilter = 'Todos';
  String _selectedDistanceRadius = 'Qualquer distância';

  List<JobOpportunityModel> _jobs = [];
  bool _isLoading = true;

  final Map<String, double> _calculatedDistancesKm = {};
  final Map<String, LatLng> _resolvedCoordinates = {};
  LatLng? _userLocation;

  @override
  void initState() {
    super.initState();
    JobApplicationManager.init();
    _loadJobs();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadJobs() async {
    setState(() => _isLoading = true);

    String? workModelParam;
    if (['Híbrido', 'Presencial', 'Remoto'].contains(_selectedFilter)) {
      workModelParam = _selectedFilter;
    }

    try {
      final rawJobs = await JobApiService.getJobs(
        search: _searchController.text.trim(),
        workModel: workModelParam,
      );

      if (!mounted) return;

      List<JobOpportunityModel> loaded;
      if (rawJobs.isNotEmpty) {
        loaded = rawJobs
            .map((item) => JobOpportunityModel.fromJson(item as Map<String, dynamic>))
            .toList();
      } else if (_searchController.text.trim().isEmpty && workModelParam == null) {
        // Se a API ainda não tiver registros (ex: banco zerado), exibe oportunidades modelo para demonstração
        loaded = List<JobOpportunityModel>.from(kMockJobOpportunities);
      } else {
        loaded = [];
      }

      // Filtro local de deficiência / acessibilidade se selecionado na barra de chips
      if (_selectedFilter == 'Libras') {
        loaded = loaded.where((j) =>
          j.accessibilityBadges.any((b) => b.toLowerCase().contains('libras')) ||
          j.fullDescription.toLowerCase().contains('libras') ||
          j.roleTitle.toLowerCase().contains('libras')
        ).toList();
      } else if (_selectedFilter == 'Cadeirante') {
        loaded = loaded.where((j) =>
          j.accessibilityBadges.any((b) =>
            b.toLowerCase().contains('cadeirante') ||
            b.toLowerCase().contains('rampa') ||
            b.toLowerCase().contains('elevador') ||
            b.toLowerCase().contains('piso') ||
            b.toLowerCase().contains('acesso')
          ) ||
          j.fullDescription.toLowerCase().contains('cadeirante') ||
          j.fullDescription.toLowerCase().contains('acessibilidade')
        ).toList();
      }

      setState(() {
        _jobs = loaded;
        _isLoading = false;
      });

      _calculateAllDistances(loaded);
    } catch (_) {
      if (mounted) {
        // Fallback resiliente para modo visitante ou falha de rede/offline
        var fallback = List<JobOpportunityModel>.from(kMockJobOpportunities);
        if (workModelParam != null) {
          fallback = fallback.where((j) => j.workModel.toLowerCase() == workModelParam!.toLowerCase()).toList();
        }
        if (_searchController.text.trim().isNotEmpty) {
          final query = _searchController.text.trim().toLowerCase();
          fallback = fallback.where((j) =>
            j.roleTitle.toLowerCase().contains(query) ||
            j.companyName.toLowerCase().contains(query) ||
            j.address.toLowerCase().contains(query)
          ).toList();
        }
        if (_selectedFilter == 'Libras') {
          fallback = fallback.where((j) =>
            j.accessibilityBadges.any((b) => b.toLowerCase().contains('libras')) ||
            j.fullDescription.toLowerCase().contains('libras')
          ).toList();
        } else if (_selectedFilter == 'Cadeirante') {
          fallback = fallback.where((j) =>
            j.accessibilityBadges.any((b) =>
              b.toLowerCase().contains('cadeirante') ||
              b.toLowerCase().contains('rampa') ||
              b.toLowerCase().contains('elevador') ||
              b.toLowerCase().contains('piso')
            ) ||
            j.fullDescription.toLowerCase().contains('cadeirante')
          ).toList();
        }
        setState(() {
          _jobs = fallback;
          _isLoading = false;
        });
        _calculateAllDistances(fallback);
      }
    }
  }

  Future<void> _calculateAllDistances(List<JobOpportunityModel> jobs) async {
    final service = LocationDistanceService.instance;
    final userLoc = await service.getUserLocation();
    if (!mounted) return;

    setState(() {
      _userLocation = userLoc;
    });

    for (final job in jobs) {
      LatLng jobCoords;
      if (job.latitude != null && job.longitude != null) {
        jobCoords = LatLng(job.latitude!, job.longitude!);
      } else {
        jobCoords = await service.geocodeAddress(job.address);
      }

      final distanceKm = service.calculateDistanceKm(userLoc, jobCoords);
      if (!mounted) return;

      setState(() {
        _resolvedCoordinates[job.id] = jobCoords;
        _calculatedDistancesKm[job.id] = distanceKm;
      });
    }

    if (mounted) {
      setState(() {
        if (_selectedFilter == 'Mais próximas') {
          _jobs.sort((a, b) {
            final distA = _calculatedDistancesKm[a.id] ?? 999999.0;
            final distB = _calculatedDistancesKm[b.id] ?? 999999.0;
            return distA.compareTo(distB);
          });
        } else if (_selectedFilter == 'Até 5 km') {
          _jobs = _jobs.where((j) {
            final d = _calculatedDistancesKm[j.id];
            return d == null || d <= 5.0;
          }).toList();
        }

        if (_selectedDistanceRadius == 'Até 3 km') {
          _jobs = _jobs.where((j) => (_calculatedDistancesKm[j.id] ?? 0) <= 3.0).toList();
        } else if (_selectedDistanceRadius == 'Até 5 km') {
          _jobs = _jobs.where((j) => (_calculatedDistancesKm[j.id] ?? 0) <= 5.0).toList();
        } else if (_selectedDistanceRadius == 'Até 10 km') {
          _jobs = _jobs.where((j) => (_calculatedDistancesKm[j.id] ?? 0) <= 10.0).toList();
        }
      });
    }
  }

  void _openFilterMenuSheet() {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: AppColors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(12)),
      ),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return SafeArea(
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.tune_rounded, color: AppColors.primary),
                        const SizedBox(width: 8),
                        const Text(
                          'Filtrar Vagas e Distância',
                          style: TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.bold,
                            color: AppColors.black,
                          ),
                        ),
                        const Spacer(),
                        IconButton(
                          onPressed: () => Navigator.of(context).pop(),
                          icon: const Icon(Icons.close, color: AppColors.grey),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Raio de distância do seu endereço',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                        color: AppColors.black87,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: ['Até 3 km', 'Até 5 km', 'Até 10 km', 'Qualquer distância']
                          .map((radius) {
                        final isSelected = _selectedDistanceRadius == radius;
                        return ChoiceChip(
                          label: Text(radius),
                          selected: isSelected,
                          selectedColor: AppColors.secondary.withValues(alpha: 0.2),
                          onSelected: (_) {
                            setModalState(() => _selectedDistanceRadius = radius);
                            setState(() => _selectedDistanceRadius = radius);
                          },
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () {
                        Navigator.of(context).pop();
                        _loadJobs();
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: AppColors.white,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(6),
                        ),
                      ),
                      child: const Text(
                        'Aplicar Filtros',
                        style: TextStyle(fontWeight: FontWeight.bold),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    final service = LocationDistanceService.instance;

    return Column(
      children: [
        // Menu de filtro superior
        Container(
          color: AppColors.white,
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Barra de busca + botão de filtro avançado
              Row(
                children: [
                  Expanded(
                    child: Container(
                      height: 44,
                      decoration: BoxDecoration(
                        color: AppColors.background,
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(
                          color: AppColors.primary.withValues(alpha: 0.15),
                        ),
                      ),
                      child: TextField(
                        controller: _searchController,
                        onSubmitted: (_) => _loadJobs(),
                        decoration: InputDecoration(
                          hintText: 'Buscar cargo, empresa ou endereço...',
                          hintStyle: const TextStyle(fontSize: 13, color: AppColors.grey),
                          prefixIcon: const Icon(
                            Icons.search_rounded,
                            color: AppColors.primary,
                            size: 20,
                          ),
                          suffixIcon: _searchController.text.isNotEmpty
                              ? IconButton(
                                  icon: const Icon(Icons.clear, size: 18),
                                  onPressed: () {
                                    _searchController.clear();
                                    _loadJobs();
                                  },
                                )
                              : null,
                          border: InputBorder.none,
                          contentPadding: const EdgeInsets.symmetric(vertical: 11),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  InkWell(
                    onTap: _openFilterMenuSheet,
                    borderRadius: BorderRadius.circular(6),
                    child: Container(
                      height: 44,
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      decoration: BoxDecoration(
                        color: AppColors.primary,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: const Row(
                        children: [
                          Icon(
                            Icons.tune_rounded,
                            color: AppColors.white,
                            size: 18,
                          ),
                          SizedBox(width: 6),
                          Text(
                            'Filtros',
                            style: TextStyle(
                              color: AppColors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 13,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),

              // Chips de filtros rápidos horizontais
              SizedBox(
                height: 34,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: kExploreFilters.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 8),
                  itemBuilder: (context, index) {
                    final filter = kExploreFilters[index];
                    final isSelected = filter == _selectedFilter;
                    return GestureDetector(
                      onTap: () {
                        setState(() {
                          _selectedFilter = filter;
                        });
                        _loadJobs();
                      },
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 180),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.secondary
                              : AppColors.background,
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(
                            color: isSelected
                                ? AppColors.secondary
                                : AppColors.primary.withValues(alpha: 0.15),
                          ),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          filter,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: isSelected ? AppColors.white : AppColors.black87,
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
        Divider(height: 1, color: AppColors.grey.withValues(alpha: 0.2)),

        // Cabeçalho indicando o cálculo de distância via GPS
        Padding(
          padding: const EdgeInsets.fromLTRB(14, 10, 14, 4),
          child: Row(
            children: [
              const Icon(
                Icons.my_location_rounded,
                size: 15,
                color: AppColors.primary,
              ),
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  '${_jobs.length} vagas • Distâncias calculadas via GPS ($_selectedDistanceRadius)',
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: AppColors.grey,
                  ),
                ),
              ),
            ],
          ),
        ),

        // Lista de oportunidades com distância calculada dinamicamente a partir do endereço
        Expanded(
          child: RefreshIndicator(
            color: AppColors.primary,
            onRefresh: _loadJobs,
            child: _isLoading
                ? ListView(
                    physics: const AlwaysScrollableScrollPhysics(
                      parent: BouncingScrollPhysics(),
                    ),
                    padding: const EdgeInsets.fromLTRB(14, 8, 14, 40),
                    children: const [
                      Center(
                        child: Padding(
                          padding: EdgeInsets.symmetric(vertical: 8),
                          child: InclusiSpinner(size: InclusiSpinnerSize.md),
                        ),
                      ),
                      JobCardSkeleton(),
                      JobCardSkeleton(),
                      JobCardSkeleton(),
                    ],
                  )
                : _jobs.isEmpty
                    ? ListView(
                        physics: const AlwaysScrollableScrollPhysics(
                          parent: BouncingScrollPhysics(),
                        ),
                        padding: const EdgeInsets.fromLTRB(20, 60, 20, 40),
                        children: [
                          Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(
                                  Icons.work_off_outlined,
                                  size: 64,
                                  color: AppColors.grey.withValues(alpha: 0.5),
                                ),
                                const SizedBox(height: 16),
                                const Text(
                                  'Nenhuma vaga encontrada',
                                  style: TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.black87,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                const Text(
                                  'Tente alterar os termos da busca ou ajustar os filtros aplicados.',
                                  textAlign: TextAlign.center,
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: AppColors.grey,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      )
                    : ValueListenableBuilder<Set<String>>(
                        valueListenable: JobApplicationManager.appliedJobIdsNotifier,
                        builder: (context, appliedSet, _) {
                          return ListView.separated(
                            physics: const AlwaysScrollableScrollPhysics(
                              parent: BouncingScrollPhysics(),
                            ),
                            padding: const EdgeInsets.fromLTRB(14, 8, 14, 40),
                            itemCount: _jobs.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 10),
                            itemBuilder: (context, index) {
                              final job = _jobs[index];
                              final distanceKm = _calculatedDistancesKm[job.id];
                              final distanceText = distanceKm != null
                                  ? service.formatDistance(distanceKm)
                                  : 'Calculando...';
                              final isApplied = JobApplicationManager.isApplied(job.id);

                              return JobListTile(
                                job: job,
                                calculatedDistanceText: distanceText,
                                isApplied: isApplied,
                                onTap: () async {
                                  await Navigator.of(context).push(
                                    JobDetailsPage.route(
                                      job: job,
                                      initialUserLocation: _userLocation,
                                      initialWorkplaceLocation:
                                          _resolvedCoordinates[job.id],
                                      initialDistanceText:
                                          distanceKm != null ? distanceText : null,
                                    ),
                                  );
                                  if (mounted) setState(() {});
                                },
                              );
                            },
                          );
                        },
                      ),
          ),
        ),
      ],
    );
  }
}
