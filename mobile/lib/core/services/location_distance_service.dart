import 'dart:convert';

import 'package:geolocator/geolocator.dart';
import 'package:http/http.dart' as http;
import 'package:latlong2/latlong.dart';

class LocationDistanceService {
  LocationDistanceService._();
  static final LocationDistanceService instance = LocationDistanceService._();

  // Posição padrão caso o GPS esteja desativado
  static const LatLng defaultUserLocation = LatLng(-23.5614, -46.6559);

  LatLng? _cachedUserLocation;
  final Map<String, LatLng> _geocodedAddressCache = {};

  /// Obtém a localização atual do usuário via GPS
  Future<LatLng> getUserLocation({bool forceRefresh = false}) async {
    if (_cachedUserLocation != null && !forceRefresh) {
      return _cachedUserLocation!;
    }

    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      LocationPermission permission = await Geolocator.checkPermission();

      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      if (serviceEnabled &&
          (permission == LocationPermission.whileInUse ||
              permission == LocationPermission.always)) {
        final pos = await Geolocator.getCurrentPosition(
          locationSettings: const LocationSettings(
            accuracy: LocationAccuracy.high,
            timeLimit: Duration(seconds: 8),
          ),
        );
        _cachedUserLocation = LatLng(pos.latitude, pos.longitude);
        return _cachedUserLocation!;
      }
    } catch (_) {}

    return _cachedUserLocation ?? defaultUserLocation;
  }

  /// Converte um endereço em coordenadas (LatLng) via Nominatim (OpenStreetMap)
  Future<LatLng> geocodeAddress(String address) async {
    if (_geocodedAddressCache.containsKey(address)) {
      return _geocodedAddressCache[address]!;
    }

    try {
      final uri = Uri.https(
        'nominatim.openstreetmap.org',
        '/search',
        {
          'q': address,
          'format': 'json',
          'limit': '1',
        },
      );

      final response = await http.get(
        uri,
        headers: {
          'User-Agent': 'InclusiLinkMobile/1.0 (com.example.inclusilink_mobile)',
        },
      ).timeout(const Duration(seconds: 6));

      if (response.statusCode == 200) {
        final list = jsonDecode(response.body) as List<dynamic>;
        if (list.isNotEmpty) {
          final first = list.first as Map<String, dynamic>;
          final lat = double.parse(first['lat'].toString());
          final lon = double.parse(first['lon'].toString());
          final coords = LatLng(lat, lon);
          _geocodedAddressCache[address] = coords;
          return coords;
        }
      }
    } catch (_) {}

    // Fallback determinístico caso a API de geocoding esteja offline
    final hash = address.hashCode;
    final latOffset = ((hash % 90) - 45) * 0.0012;
    final lngOffset = (((hash ~/ 90) % 90) - 45) * 0.0012;
    final fallback = LatLng(
      defaultUserLocation.latitude + latOffset,
      defaultUserLocation.longitude + lngOffset,
    );
    _geocodedAddressCache[address] = fallback;
    return fallback;
  }

  /// Calcula a distância em quilômetros entre duas coordenadas
  double calculateDistanceKm(LatLng from, LatLng to) {
    final meters = Geolocator.distanceBetween(
      from.latitude,
      from.longitude,
      to.latitude,
      to.longitude,
    );
    return meters / 1000.0;
  }

  /// Formata a distância calculada para exibição ("850 m de você" ou "2,4 km de você")
  String formatDistance(double distanceKm) {
    if (distanceKm < 1.0) {
      final meters = (distanceKm * 1000).round();
      return '$meters m de você';
    }
    final formatted = distanceKm.toStringAsFixed(1).replaceAll('.', ',');
    return '$formatted km de você';
  }
}
