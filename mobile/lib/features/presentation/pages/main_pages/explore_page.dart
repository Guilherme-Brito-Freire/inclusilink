import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/services/location_distance_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/features/data/mocks/job_opportunities_mock.dart';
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

  String _selectedFilter = kExploreFilters.first;
  String _selectedDistanceRadius = 'Qualquer distância';

  final Map<String, double> _calculatedDistancesKm = {};
  final Map<String, LatLng> _resolvedCoordinates = {};
  LatLng? _userLocation;

  @override
  void initState() {
    super.initState();
    _calculateAllDistances();
  }

  Future<void> _calculateAllDistances() async {
    final service = LocationDistanceService.instance;
    final userLoc = await service.getUserLocation();
    if (!mounted) return;

    setState(() {
      _userLocation = userLoc;
    });

    for (final job in kMockJobOpportunities) {
      final jobCoords = await service.geocodeAddress(job.address);
      final distanceKm = service.calculateDistanceKm(userLoc, jobCoords);
      if (!mounted) return;

      setState(() {
        _resolvedCoordinates[job.id] = jobCoords;
        _calculatedDistancesKm[job.id] = distanceKm;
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
                      onPressed: () => Navigator.of(context).pop(),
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
                      child: const TextField(
                        decoration: InputDecoration(
                          hintText: 'Buscar cargo, empresa ou endereço...',
                          hintStyle: TextStyle(fontSize: 13, color: AppColors.grey),
                          prefixIcon: Icon(
                            Icons.search_rounded,
                            color: AppColors.primary,
                            size: 20,
                          ),
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.symmetric(vertical: 11),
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
                  '${kMockJobOpportunities.length} vagas • Distâncias calculadas via GPS ($_selectedDistanceRadius)',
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
          child: ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(
              parent: BouncingScrollPhysics(),
            ),
            padding: const EdgeInsets.fromLTRB(14, 8, 14, 40),
            itemCount: kMockJobOpportunities.length,
            separatorBuilder: (_, _) => const SizedBox(height: 10),
            itemBuilder: (context, index) {
              final job = kMockJobOpportunities[index];
              final distanceKm = _calculatedDistancesKm[job.id];
              final distanceText = distanceKm != null
                  ? service.formatDistance(distanceKm)
                  : 'Calculando...';

              return JobListTile(
                job: job,
                calculatedDistanceText: distanceText,
                onTap: () {
                  Navigator.of(context).push(
                    JobDetailsPage.route(
                      job: job,
                      initialUserLocation: _userLocation,
                      initialWorkplaceLocation: _resolvedCoordinates[job.id],
                      initialDistanceText: distanceKm != null ? distanceText : null,
                    ),
                  );
                },
              );
            },
          ),
        ),
      ],
    );
  }
}
