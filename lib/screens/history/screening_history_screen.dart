import 'package:flutter/material.dart';
import 'dart:convert';
import 'package:provider/provider.dart';
import '../../core/colors.dart';
import '../../models/screening_model.dart';
import '../../providers/screening_provider.dart';
import '../screening/screening_results_screen.dart';
import '../screening/select_patient_screen.dart';

class ScreeningHistoryScreen extends StatefulWidget {
  const ScreeningHistoryScreen({super.key});

  @override
  State<ScreeningHistoryScreen> createState() => _ScreeningHistoryScreenState();
}

class _ScreeningHistoryScreenState extends State<ScreeningHistoryScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedRiskFilter = 'All'; // 'All', 'High', 'Medium', 'Low'

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Color _getRiskColor(String level) {
    switch (level) {
      case 'High':
        return AppColors.error;
      case 'Medium':
        return AppColors.warning;
      case 'Inappropriate Image':
      case 'Invalid Image':
        return Colors.deepOrange;
      case 'Low':
      default:
        return AppColors.success;
    }
  }

  List<ScreeningModel> _filterScreenings(List<ScreeningModel> allScreenings) {
    return allScreenings.where((item) {
      // 1. Risk Level Filter
      if (_selectedRiskFilter != 'All') {
        if (item.riskLevel.toLowerCase() != _selectedRiskFilter.toLowerCase()) {
          return false;
        }
      }

      // 2. Search Query Filter (Patient Name, Symptoms, Risk, Gender, Date)
      if (_searchQuery.trim().isEmpty) return true;
      final q = _searchQuery.trim().toLowerCase();

      final nameMatch = item.patientDetails.name.toLowerCase().contains(q);
      final riskMatch = item.riskLevel.toLowerCase().contains(q);
      final genderMatch = item.patientDetails.gender.toLowerCase().contains(q);
      final symptomsMatch = item.patientDetails.symptoms.toLowerCase().contains(q);
      final dateMatch = item.date.toString().toLowerCase().contains(q);

      return nameMatch || riskMatch || genderMatch || symptomsMatch || dateMatch;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final allScreenings = context.watch<ScreeningProvider>().screenings;
    final filteredScreenings = _filterScreenings(allScreenings);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Screening History'),
        centerTitle: true,
        backgroundColor: AppColors.primary,
        elevation: 0,
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Top Search & Filter Bar
            Container(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
              decoration: BoxDecoration(
                color: Colors.white,
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.04),
                    blurRadius: 8,
                    offset: const Offset(0, 3),
                  ),
                ],
              ),
              child: Column(
                children: [
                  // Search Field
                  TextField(
                    controller: _searchController,
                    onChanged: (val) => setState(() => _searchQuery = val),
                    decoration: InputDecoration(
                      hintText: 'Search by patient name, risk, symptoms...',
                      hintStyle: TextStyle(color: Colors.grey.shade400, fontSize: 14),
                      prefixIcon: const Icon(Icons.search, color: AppColors.primary),
                      suffixIcon: _searchQuery.isNotEmpty
                          ? IconButton(
                              icon: const Icon(Icons.clear, color: Colors.grey, size: 20),
                              onPressed: () {
                                _searchController.clear();
                                setState(() => _searchQuery = '');
                              },
                            )
                          : null,
                      filled: true,
                      fillColor: AppColors.background,
                      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Filter Chips
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _buildFilterChip('All', allScreenings.length),
                        const SizedBox(width: 8),
                        _buildFilterChip(
                          'High',
                          allScreenings.where((s) => s.riskLevel == 'High').length,
                          color: AppColors.error,
                        ),
                        const SizedBox(width: 8),
                        _buildFilterChip(
                          'Medium',
                          allScreenings.where((s) => s.riskLevel == 'Medium').length,
                          color: AppColors.warning,
                        ),
                        const SizedBox(width: 8),
                        _buildFilterChip(
                          'Low',
                          allScreenings.where((s) => s.riskLevel == 'Low').length,
                          color: AppColors.success,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // Results count header
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 4),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Flexible(
                    child: Text(
                      'Screening Records',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: Colors.grey.shade800,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Showing ${filteredScreenings.length} of ${allScreenings.length}',
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textSecondary,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),

            // Content List or Empty State
            Expanded(
              child: allScreenings.isEmpty
                  ? _buildEmptyState()
                  : filteredScreenings.isEmpty
                      ? _buildNoResultsState()
                      : ListView.builder(
                          padding: const EdgeInsets.all(16),
                          itemCount: filteredScreenings.length,
                          itemBuilder: (context, index) {
                            final item = filteredScreenings[index];
                            return _buildScreeningCard(item);
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterChip(String label, int count, {Color? color}) {
    final isSelected = _selectedRiskFilter == label;
    final chipColor = color ?? AppColors.primary;

    return FilterChip(
      label: Text(
        '$label ($count)',
        style: TextStyle(
          color: isSelected ? Colors.white : Colors.grey.shade800,
          fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
          fontSize: 13,
        ),
      ),
      selected: isSelected,
      onSelected: (val) {
        setState(() {
          _selectedRiskFilter = label;
        });
      },
      selectedColor: chipColor,
      backgroundColor: AppColors.background,
      checkmarkColor: Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(
          color: isSelected ? chipColor : Colors.grey.shade300,
        ),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
    );
  }

  Widget _buildScreeningCard(ScreeningModel item) {
    final riskColor = _getRiskColor(item.riskLevel);
    final dateStr = item.date.toString().substring(0, 16);

    return Card(
      margin: const EdgeInsets.only(bottom: 14),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      elevation: 2,
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => ScreeningResultsScreen(result: item)),
        ),
        child: Padding(
          padding: const EdgeInsets.all(14.0),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              // Image Thumbnail
              ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: Container(
                  width: 64,
                  height: 64,
                  color: Colors.grey.shade200,
                  child: item.imagePath.startsWith('data:image')
                      ? Image.memory(
                          base64Decode(item.imagePath.split(',').last),
                          fit: BoxFit.cover,
                        )
                      : Image.network(
                          item.imagePath,
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) => const Icon(
                            Icons.image_not_supported,
                            color: Colors.grey,
                            size: 28,
                          ),
                        ),
                ),
              ),
              const SizedBox(width: 14),

              // Patient Info & Meta
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            item.patientDetails.name.isNotEmpty
                                ? item.patientDetails.name
                                : 'Patient',
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 16,
                              color: AppColors.textPrimary,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: riskColor.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: riskColor.withValues(alpha: 0.4)),
                          ),
                          child: Text(
                            item.riskLevel,
                            style: TextStyle(
                              color: riskColor,
                              fontWeight: FontWeight.bold,
                              fontSize: 11,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${item.patientDetails.age} yrs • ${item.patientDetails.gender} • ${item.patientDetails.smokingHabit} smoker',
                      style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Wrap(
                      crossAxisAlignment: WrapCrossAlignment.center,
                      spacing: 4,
                      children: [
                        const Icon(Icons.access_time, size: 12, color: Colors.grey),
                        Text(
                          dateStr,
                          style: TextStyle(fontSize: 11, color: Colors.grey.shade600),
                        ),
                        if (item.confidence > 0)
                          Text(
                            '• ${item.confidence.toStringAsFixed(1)}% AI Conf.',
                            style: TextStyle(
                              fontSize: 11,
                              color: Colors.grey.shade600,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 6),
              const Icon(Icons.chevron_right, color: AppColors.primary, size: 20),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.08),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.history_rounded, size: 54, color: AppColors.primary),
            ),
            const SizedBox(height: 16),
            const Text(
              'No Screenings Recorded',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            const Text(
              'You have not performed any oral cancer screenings yet. Start a screening to save clinical records here.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const SelectPatientScreen()),
                );
              },
              icon: const Icon(Icons.add_a_photo_outlined, color: Colors.white),
              label: const Text('Start First Screening', style: TextStyle(color: Colors.white)),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 12),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildNoResultsState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.search_off_rounded, size: 56, color: Colors.grey.shade400),
            const SizedBox(height: 14),
            Text(
              'No matches found',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.grey.shade800),
            ),
            const SizedBox(height: 6),
            Text(
              'No records match "$_searchQuery" with filter "$_selectedRiskFilter".',
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 18),
            TextButton.icon(
              onPressed: () {
                _searchController.clear();
                setState(() {
                  _searchQuery = '';
                  _selectedRiskFilter = 'All';
                });
              },
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Reset Filters'),
            ),
          ],
        ),
      ),
    );
  }
}
