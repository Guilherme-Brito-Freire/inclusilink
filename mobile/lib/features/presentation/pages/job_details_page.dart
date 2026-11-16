import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:http/http.dart' as http;
import 'package:inclusilink_mobile/core/api/job_application_api_service.dart';
import 'package:inclusilink_mobile/core/services/job_application_manager.dart';
import 'package:inclusilink_mobile/core/services/location_distance_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_app_bar.dart';
import 'package:inclusilink_mobile/features/data/models/job_opportunity_model.dart';
import 'chat_conversation_page.dart';
import 'package:latlong2/latlong.dart';
import 'package:url_launcher/url_launcher.dart';

class JobDetailsPage extends StatefulWidget {
  final JobOpportunityModel job;
  final LatLng? initialUserLocation;
  final LatLng? initialWorkplaceLocation;
  final String? initialDistanceText;

  const JobDetailsPage({
    super.key,
    required this.job,
    this.initialUserLocation,
    this.initialWorkplaceLocation,
    this.initialDistanceText,
  });

  static Route<void> route({
    required JobOpportunityModel job,
    LatLng? initialUserLocation,
    LatLng? initialWorkplaceLocation,
    String? initialDistanceText,
  }) {
    return PageRouteBuilder<void>(
      transitionDuration: const Duration(milliseconds: 320),
      reverseTransitionDuration: const Duration(milliseconds: 260),
      pageBuilder: (context, animation, secondaryAnimation) {
        return JobDetailsPage(
          job: job,
          initialUserLocation: initialUserLocation,
          initialWorkplaceLocation: initialWorkplaceLocation,
          initialDistanceText: initialDistanceText,
        );
      },
      transitionsBuilder: (context, animation, secondaryAnimation, child) {
        final curved = CurvedAnimation(
          parent: animation,
          curve: Curves.easeOutCubic,
        );
        return FadeTransition(
          opacity: curved,
          child: SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(0.04, 0.0),
              end: Offset.zero,
            ).animate(curved),
            child: child,
          ),
        );
      },
    );
  }

  @override
  State<JobDetailsPage> createState() => _JobDetailsPageState();
}

class _JobDetailsPageState extends State<JobDetailsPage> {
  final MapController _mapController = MapController();

  late LatLng _userLocation;
  late LatLng _workplaceLocation;
  late String _distanceText;
  List<LatLng> _routePoints = [];
  bool _isLoadingGps = true;
  String _gpsStatusText = 'Calculando distância e rota a partir do seu GPS...';
  bool _hasApplied = false;
  bool _isApplying = false;

  @override
  void initState() {
    super.initState();
    _userLocation =
        widget.initialUserLocation ?? LocationDistanceService.defaultUserLocation;
    _workplaceLocation =
        widget.initialWorkplaceLocation ?? LocationDistanceService.defaultUserLocation;
    _distanceText = widget.initialDistanceText ?? 'Calculando...';
    _routePoints = [_userLocation, _workplaceLocation];
    _hasApplied = JobApplicationManager.isApplied(widget.job.id);
    _initLocationAndRoute();
  }

  Future<void> _initLocationAndRoute() async {
    final service = LocationDistanceService.instance;

    final userLoc = await service.getUserLocation();
    final workplaceLoc =
        widget.initialWorkplaceLocation ?? await service.geocodeAddress(widget.job.address);

    final distanceKm = service.calculateDistanceKm(userLoc, workplaceLoc);
    final formattedDistance = service.formatDistance(distanceKm);

    if (mounted) {
      setState(() {
        _userLocation = userLoc;
        _workplaceLocation = workplaceLoc;
        _distanceText = formattedDistance;
        _routePoints = [userLoc, workplaceLoc];
        _gpsStatusText = 'Distância calculada via GPS até ${widget.job.address}';
      });
    }

    await _fetchOsrmRoute(userLoc, workplaceLoc);

    if (mounted) {
      setState(() {
        _isLoadingGps = false;
      });
      _centerMapOnRoute();
    }
  }

  Future<void> _fetchOsrmRoute(LatLng start, LatLng end) async {
    try {
      final url = Uri.parse(
        'https://router.project-osrm.org/route/v1/driving/'
        '${start.longitude},${start.latitude};${end.longitude},${end.latitude}'
        '?overview=full&geometries=geojson',
      );
      final response = await http.get(url).timeout(const Duration(seconds: 6));
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body) as Map<String, dynamic>;
        final routes = data['routes'] as List<dynamic>?;
        if (routes != null && routes.isNotEmpty) {
          final firstRoute = routes.first as Map<String, dynamic>;
          final geometry = firstRoute['geometry'] as Map<String, dynamic>;
          final coords = geometry['coordinates'] as List<dynamic>;
          final points = coords.map((c) {
            final pair = c as List<dynamic>;
            return LatLng(
              (pair[1] as num).toDouble(),
              (pair[0] as num).toDouble(),
            );
          }).toList();

          // Se a rota por rua retornar a distância real de condução, atualiza o badge
          final routeMeters = (firstRoute['distance'] as num?)?.toDouble();

          if (points.isNotEmpty && mounted) {
            setState(() {
              _routePoints = points;
              if (routeMeters != null && routeMeters > 0) {
                _distanceText = LocationDistanceService.instance
                    .formatDistance(routeMeters / 1000.0);
              }
            });
          }
        }
      }
    } catch (_) {}
  }

  void _centerMapOnRoute() {
    try {
      final bounds = LatLngBounds.fromPoints([_userLocation, _workplaceLocation]);
      _mapController.fitCamera(
        CameraFit.bounds(
          bounds: bounds,
          padding: const EdgeInsets.all(48),
        ),
      );
    } catch (_) {}
  }

  Future<void> _openExternalGpsNavigation() async {
    final origin = '${_userLocation.latitude},${_userLocation.longitude}';
    final destination = Uri.encodeComponent(widget.job.address);

    final googleMapsUri = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&origin=$origin&destination=$destination&travelmode=driving',
    );

    final launched = await launchUrl(
      googleMapsUri,
      mode: LaunchMode.externalApplication,
    );

    if (!launched && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Não foi possível abrir o aplicativo de mapas externo.'),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final job = widget.job;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: const CustomAppBar(),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              physics: const BouncingScrollPhysics(),
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Cabeçalho da Vaga
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.white,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: AppColors.primary.withValues(alpha: 0.12),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Container(
                              width: 52,
                              height: 52,
                              decoration: BoxDecoration(
                                color: AppColors.primary.withValues(alpha: 0.08),
                                borderRadius: BorderRadius.circular(6),
                                border: Border.all(
                                  color: AppColors.primary.withValues(alpha: 0.2),
                                ),
                              ),
                              child: Icon(
                                job.companyIcon,
                                color: AppColors.primary,
                                size: 28,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    job.roleTitle,
                                    style: const TextStyle(
                                      fontSize: 18,
                                      fontWeight: FontWeight.bold,
                                      color: AppColors.black,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    '${job.companyName} • ${job.postedTime}',
                                    style: const TextStyle(
                                      fontSize: 13,
                                      color: AppColors.grey,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 14),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            _InfoBadge(
                              icon: Icons.near_me_rounded,
                              label: _distanceText,
                              color: AppColors.secondary,
                            ),
                            _InfoBadge(
                              icon: Icons.work_outline_rounded,
                              label: job.workModel,
                              color: AppColors.primary,
                            ),
                            _InfoBadge(
                              icon: Icons.payments_outlined,
                              label: job.salaryRange,
                              color: AppColors.black,
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            const Icon(
                              Icons.location_on_outlined,
                              size: 16,
                              color: AppColors.grey,
                            ),
                            const SizedBox(width: 6),
                            Expanded(
                              child: Text(
                                job.address,
                                style: const TextStyle(
                                  fontSize: 13,
                                  color: AppColors.black87,
                                ),
                              ),
                            ),
                          ],
                        ),
                        if (_hasApplied) ...[
                          const SizedBox(height: 14),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 10,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFFE8F5E9),
                              borderRadius: BorderRadius.circular(6),
                              border: Border.all(
                                color: const Color(0xFF81C784),
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Row(
                                  children: [
                                    Icon(
                                      Icons.check_circle_rounded,
                                      color: Color(0xFF2E7D32),
                                      size: 20,
                                    ),
                                    SizedBox(width: 10),
                                    Expanded(
                                      child: Text(
                                        'Você já se candidatou a esta oportunidade! Acompanhe as atualizações no seu perfil.',
                                        style: TextStyle(
                                          color: Color(0xFF1B5E20),
                                          fontSize: 12.5,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                SizedBox(
                                  width: double.infinity,
                                  child: OutlinedButton.icon(
                                    onPressed: () {
                                      final intJobId = int.tryParse(job.id.replaceAll(RegExp(r'\D'), ''));
                                      Navigator.of(context).push(
                                        MaterialPageRoute(
                                          builder: (_) => ChatConversationPage(
                                            targetUserId: 0,
                                            targetUserName: job.companyName,
                                            jobId: intJobId,
                                          ),
                                        ),
                                      );
                                    },
                                    style: OutlinedButton.styleFrom(
                                      foregroundColor: const Color(0xFF1B5E20),
                                      side: const BorderSide(color: Color(0xFF81C784), width: 1.2),
                                      padding: const EdgeInsets.symmetric(vertical: 10),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                    icon: const Icon(Icons.chat_bubble_outline_rounded, size: 18),
                                    label: const Text(
                                      'Conversar com a Empresa em Tempo Real',
                                      style: TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),

                  const SizedBox(height: 16),

                  // Seção de GPS e Rota Interativa
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.white,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: AppColors.primary.withValues(alpha: 0.12),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(
                              Icons.route_rounded,
                              color: AppColors.primary,
                              size: 20,
                            ),
                            const SizedBox(width: 8),
                            const Expanded(
                              child: Text(
                                'Rota e GPS até o Trabalho',
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.black,
                                ),
                              ),
                            ),
                            IconButton(
                              onPressed: _centerMapOnRoute,
                              tooltip: 'Centralizar rota',
                              icon: const Icon(
                                Icons.my_location_rounded,
                                size: 20,
                                color: AppColors.primary,
                              ),
                              visualDensity: VisualDensity.compact,
                            ),
                          ],
                        ),
                        Row(
                          children: [
                            if (_isLoadingGps)
                              const Padding(
                                padding: EdgeInsets.only(right: 8),
                                child: SizedBox(
                                  width: 12,
                                  height: 12,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                ),
                              ),
                            Expanded(
                              child: Text(
                                _gpsStatusText,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.grey,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),

                        // Mapa interativo (OpenStreetMap + Rota)
                        ClipRRect(
                          borderRadius: BorderRadius.circular(6),
                          child: SizedBox(
                            height: 235,
                            width: double.infinity,
                            child: FlutterMap(
                              mapController: _mapController,
                              options: MapOptions(
                                initialCenter: _userLocation,
                                initialZoom: 13.5,
                                onMapReady: _centerMapOnRoute,
                              ),
                              children: [
                                TileLayer(
                                  urlTemplate:
                                      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                                  userAgentPackageName: 'com.example.inclusilink_mobile',
                                ),
                                PolylineLayer(
                                  polylines: [
                                    Polyline(
                                      points: _routePoints,
                                      strokeWidth: 5.0,
                                      color: AppColors.primary,
                                    ),
                                  ],
                                ),
                                MarkerLayer(
                                  markers: [
                                    Marker(
                                      point: _userLocation,
                                      width: 110,
                                      height: 62,
                                      child: Column(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 6,
                                              vertical: 2,
                                            ),
                                            decoration: BoxDecoration(
                                              color: AppColors.primary,
                                              borderRadius: BorderRadius.circular(4),
                                            ),
                                            child: const Text(
                                              'Você',
                                              style: TextStyle(
                                                color: AppColors.white,
                                                fontSize: 10,
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Container(
                                            width: 28,
                                            height: 28,
                                            decoration: BoxDecoration(
                                              color: AppColors.primary,
                                              shape: BoxShape.circle,
                                              border: Border.all(
                                                color: AppColors.white,
                                                width: 2.5,
                                              ),
                                            ),
                                            child: const Icon(
                                              Icons.person_pin_circle_rounded,
                                              color: AppColors.white,
                                              size: 18,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Marker(
                                      point: _workplaceLocation,
                                      width: 130,
                                      height: 66,
                                      child: Column(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 6,
                                              vertical: 2,
                                            ),
                                            decoration: BoxDecoration(
                                              color: AppColors.secondary,
                                              borderRadius: BorderRadius.circular(4),
                                            ),
                                            child: Text(
                                              job.companyName,
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: const TextStyle(
                                                color: AppColors.white,
                                                fontSize: 10,
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Container(
                                            width: 30,
                                            height: 30,
                                            decoration: BoxDecoration(
                                              color: AppColors.secondary,
                                              borderRadius: BorderRadius.circular(6),
                                              border: Border.all(
                                                color: AppColors.white,
                                                width: 2,
                                              ),
                                            ),
                                            child: const Icon(
                                              Icons.business_rounded,
                                              color: AppColors.white,
                                              size: 17,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),

                        // Botão para abrir no GPS nativo (Google Maps / Waze)
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton.icon(
                            onPressed: _openExternalGpsNavigation,
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.primary,
                              side: const BorderSide(
                                color: AppColors.primary,
                                width: 1.5,
                              ),
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(6),
                              ),
                            ),
                            icon: const Icon(Icons.navigation_rounded, size: 18),
                            label: const Text(
                              'Abrir Rota no Google Maps / GPS',
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 16),

                  // Descrição Completa, Acessibilidade, Requisitos e Benefícios
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.white,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: AppColors.primary.withValues(alpha: 0.12),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Sobre a Vaga',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: AppColors.black,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          job.fullDescription,
                          style: const TextStyle(
                            fontSize: 14,
                            color: AppColors.black87,
                            height: 1.55,
                          ),
                        ),
                        const SizedBox(height: 20),

                        const Text(
                          'Acessibilidade no Local de Trabalho',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                            color: AppColors.black,
                          ),
                        ),
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: job.accessibilityBadges.map((badge) {
                            return Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.secondary.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Icon(
                                    Icons.accessible_forward_rounded,
                                    size: 15,
                                    color: AppColors.secondary,
                                  ),
                                  const SizedBox(width: 6),
                                  Text(
                                    badge,
                                    style: const TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: AppColors.black,
                                    ),
                                  ),
                                ],
                              ),
                            );
                          }).toList(),
                        ),
                        const SizedBox(height: 20),

                        const Text(
                          'Requisitos',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                            color: AppColors.black,
                          ),
                        ),
                        const SizedBox(height: 8),
                        ...job.requirements.map(
                          (req) => Padding(
                            padding: const EdgeInsets.only(bottom: 6),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Padding(
                                  padding: EdgeInsets.only(top: 3),
                                  child: Icon(
                                    Icons.check_circle_outline_rounded,
                                    size: 16,
                                    color: AppColors.primary,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    req,
                                    style: const TextStyle(
                                      fontSize: 14,
                                      color: AppColors.black87,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 16),

                        const Text(
                          'Benefícios',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                            color: AppColors.black,
                          ),
                        ),
                        const SizedBox(height: 8),
                        ...job.benefits.map(
                          (benefit) => Padding(
                            padding: const EdgeInsets.only(bottom: 6),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Padding(
                                  padding: EdgeInsets.only(top: 3),
                                  child: Icon(
                                    Icons.star_border_rounded,
                                    size: 16,
                                    color: AppColors.secondary,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    benefit,
                                    style: const TextStyle(
                                      fontSize: 14,
                                      color: AppColors.black87,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Botão fixo inferior para Candidatar-se
          Container(
            padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
            decoration: BoxDecoration(
              color: AppColors.white,
              border: Border(
                top: BorderSide(color: AppColors.grey.withValues(alpha: 0.2)),
              ),
            ),
            child: SafeArea(
              top: false,
              child: SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: (_hasApplied || _isApplying)
                      ? null
                      : () async {
                          final messenger = ScaffoldMessenger.of(context);
                          final intJobId = int.tryParse(job.id);
                          if (intJobId == null || intJobId <= 0) {
                            messenger.showSnackBar(
                              const SnackBar(
                                content: Text('Vaga inválida para candidatura.'),
                                backgroundColor: Colors.red,
                              ),
                            );
                            return;
                          }

                          setState(() => _isApplying = true);

                          try {
                            await JobApplicationApiService.applyToJob(intJobId);
                            await JobApplicationManager.markAsApplied(job.id);
                            if (!mounted) return;
                            setState(() {
                              _hasApplied = true;
                            });
                            messenger.showSnackBar(
                              SnackBar(
                                content: Text(
                                  'Candidatura enviada para ${job.companyName}!',
                                ),
                                backgroundColor: const Color(0xFF2E7D32),
                              ),
                            );
                          } catch (err) {
                            if (!mounted) return;
                            final errStr = err.toString().toLowerCase();
                            final isAlready = errStr.contains('já se candidatou') || errStr.contains('409');
                            if (isAlready) {
                              await JobApplicationManager.markAsApplied(job.id);
                              setState(() {
                                _hasApplied = true;
                              });
                            }
                            final msg = errStr.contains('401')
                                ? 'Faça login na sua conta para se candidatar.'
                                : isAlready
                                    ? 'Você já se candidatou para esta vaga!'
                                    : 'Não foi possível enviar sua candidatura. Tente novamente.';
                            messenger.showSnackBar(
                              SnackBar(
                                content: Text(msg),
                                backgroundColor: isAlready ? const Color(0xFF2E7D32) : Colors.red,
                              ),
                            );
                          } finally {
                            if (mounted) {
                              setState(() => _isApplying = false);
                            }
                          }
                        },
                  style: ElevatedButton.styleFrom(
                    backgroundColor:
                        _hasApplied ? const Color(0xFF2E7D32) : AppColors.primary,
                    disabledBackgroundColor:
                        _hasApplied ? const Color(0xFFE8F5E9) : null,
                    disabledForegroundColor:
                        _hasApplied ? const Color(0xFF1B5E20) : null,
                    foregroundColor: AppColors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(6),
                      side: _hasApplied
                          ? const BorderSide(color: Color(0xFF81C784), width: 1.2)
                          : BorderSide.none,
                    ),
                  ),
                  icon: _isApplying
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : Icon(
                          _hasApplied
                              ? Icons.check_circle_rounded
                              : Icons.send_rounded,
                        ),
                  label: Text(
                    _isApplying
                        ? 'Enviando...'
                        : (_hasApplied
                            ? 'Candidatura Enviada ✓'
                            : 'Candidatar-se à Vaga'),
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InfoBadge extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;

  const _InfoBadge({
    required this.icon,
    required this.label,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: color),
          const SizedBox(width: 5),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}
