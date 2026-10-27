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
  });
}
