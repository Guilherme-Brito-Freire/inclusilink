import 'package:flutter/material.dart';

class JobOpportunityModel {
  final String id;
  final String roleTitle;
  final String companyName;
  final String neighborhood;
  final String address;
  final String workModel;
  final String salaryRange;
  final List<String> accessibilityBadges;
  final String fullDescription;
  final List<String> requirements;
  final List<String> benefits;
  final IconData companyIcon;
  final String postedTime;
  final double? latitude;
  final double? longitude;

  const JobOpportunityModel({
    required this.id,
    required this.roleTitle,
    required this.companyName,
    required this.neighborhood,
    required this.address,
    required this.workModel,
    required this.salaryRange,
    required this.accessibilityBadges,
    required this.fullDescription,
    required this.requirements,
    required this.benefits,
    required this.companyIcon,
    required this.postedTime,
    this.latitude,
    this.longitude,
  });

  factory JobOpportunityModel.fromJson(Map<String, dynamic> json) {
    final rawBadges = json['accessibilityBadges'];
    final List<String> badges = rawBadges is List
        ? rawBadges.map((b) => b.toString()).toList()
        : [json['disabilityType']?.toString() ?? 'Acessibilidade Garantida'];

    final rawReqs = json['requirements'];
    final List<String> reqs = rawReqs is List
        ? rawReqs.map((r) => r.toString()).toList()
        : [];

    final rawBens = json['benefits'];
    final List<String> bens = rawBens is List
        ? rawBens.map((b) => b.toString()).toList()
        : [];

    final lat = (json['latitude'] as num?)?.toDouble();
    final lng = (json['longitude'] as num?)?.toDouble();

    return JobOpportunityModel(
      id: json['id']?.toString() ?? '0',
      roleTitle: json['name']?.toString() ?? 'Oportunidade Inclusiva',
      companyName: json['companyName']?.toString() ?? 'Empresa Parceira',
      neighborhood: json['location']?.toString() ?? 'São Paulo, SP',
      address: json['address']?.toString() ?? json['location']?.toString() ?? 'São Paulo, SP',
      workModel: json['workModel']?.toString() ?? json['type']?.toString() ?? 'Presencial',
      salaryRange: json['salaryRange']?.toString() ?? 'A combinar',
      accessibilityBadges: badges.isNotEmpty ? badges : ['Acessibilidade Garantida'],
      fullDescription: json['fullDescription']?.toString() ?? '',
      requirements: reqs,
      benefits: bens,
      companyIcon: Icons.business_rounded,
      postedTime: json['startDate'] != null ? 'Aberta' : 'Recente',
      latitude: lat,
      longitude: lng,
    );
  }
}
