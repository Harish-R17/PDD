import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:image_picker/image_picker.dart';
import 'package:image/image.dart' as img;
import '../../core/colors.dart';
import '../../models/user_model.dart';
import '../../providers/auth_provider.dart';
import '../../widgets/custom_button.dart';
import '../../widgets/custom_textfield.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _phoneController = TextEditingController();
  String? _profileImageBase64;

  bool _isSaving = false;
  bool _isUploadingImage = false;
  bool _hasUserEdited = false;
  String? _lastLoadedUserId;

  @override
  void initState() {
    super.initState();
    _nameController.addListener(() => _hasUserEdited = true);
    _emailController.addListener(() => _hasUserEdited = true);
    _phoneController.addListener(() => _hasUserEdited = true);

    // Initial sync
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AuthProvider>().reloadProfile();
    });
  }

  void _syncControllersWithUser(UserModel user) {
    if (!_hasUserEdited || _lastLoadedUserId != user.id) {
      _nameController.text = user.name;
      _emailController.text = user.email;
      _phoneController.text = user.phone ?? '';
      _profileImageBase64 = user.profileImage;
      _lastLoadedUserId = user.id;
      _hasUserEdited = false;
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.gallery);
    if (pickedFile != null) {
      setState(() => _isUploadingImage = true);
      try {
        final bytes = await pickedFile.readAsBytes();
        final decodedImage = img.decodeImage(bytes);
        if (decodedImage != null) {
          final resized = img.copyResize(decodedImage, width: 200);
          final compressedBytes = img.encodeJpg(resized, quality: 70);
          final base64String = base64Encode(compressedBytes);

          setState(() {
            _profileImageBase64 = base64String;
          });

          if (mounted) {
            final err = await context.read<AuthProvider>().updateProfile(
              name: _nameController.text.trim(),
              email: _emailController.text.trim(),
              phone: _phoneController.text.trim(),
              profileImage: _profileImageBase64,
            );
            if (mounted) {
              if (err == null) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Profile photo updated and synced!'),
                    backgroundColor: AppColors.success,
                  ),
                );
              } else {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text(err), backgroundColor: AppColors.error),
                );
              }
            }
          }
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to process image: $e'), backgroundColor: AppColors.error),
          );
        }
      } finally {
        if (mounted) setState(() => _isUploadingImage = false);
      }
    }
  }

  Future<void> _saveProfile() async {
    final name = _nameController.text.trim();
    final email = _emailController.text.trim();
    final phone = _phoneController.text.trim();

    if (name.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your full name.'), backgroundColor: Colors.orange),
      );
      return;
    }

    if (email.isEmpty || !email.contains('@')) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid email address.'), backgroundColor: Colors.orange),
      );
      return;
    }

    setState(() => _isSaving = true);
    final error = await context.read<AuthProvider>().updateProfile(
      name: name,
      email: email,
      phone: phone,
      profileImage: _profileImageBase64,
    );

    if (mounted) {
      setState(() {
        _isSaving = false;
        _hasUserEdited = false;
      });

      if (error == null) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Profile updated & synced across all devices!'),
            backgroundColor: AppColors.success,
          ),
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(error),
            backgroundColor: AppColors.error,
          ),
        );
      }
    }
  }

  void _changePasswordDialog() {
    final oldPassCtrl = TextEditingController();
    final newPassCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (dialogCtx) {
        return AlertDialog(
          title: const Text('Change Password'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: oldPassCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Current Password'),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: newPassCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'New Password (min 6 chars)'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(dialogCtx), child: const Text('Cancel')),
            ElevatedButton(
              onPressed: () async {
                final oldP = oldPassCtrl.text;
                final newP = newPassCtrl.text;
                if (oldP.isNotEmpty && newP.length >= 8 && RegExp(r'[0-9]').hasMatch(newP)) {
                  Navigator.pop(dialogCtx);
                  final success = await context.read<AuthProvider>().changePassword(oldP, newP);
                  if (mounted) {
                    if (success) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Password updated successfully!'),
                          backgroundColor: AppColors.success,
                        ),
                      );
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Failed to update password. Check your current password.'),
                          backgroundColor: AppColors.error,
                        ),
                      );
                    }
                  }
                } else if (newP.length < 8 || !RegExp(r'[0-9]').hasMatch(newP)) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('New password must be at least 8 characters and include at least one number.'),
                      backgroundColor: Colors.orange,
                    ),
                  );
                }
              },
              child: const Text('Save'),
            ),
          ],
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.currentUser;

    if (user != null) {
      _syncControllersWithUser(user);
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: () async {
            await context.read<AuthProvider>().reloadProfile();
          },
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(24.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                const SizedBox(height: 16),
                // Profile Avatar with Camera Overlay
                GestureDetector(
                  onTap: _isUploadingImage ? null : _pickImage,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Container(
                        width: 120,
                        height: 120,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: AppColors.primary.withValues(alpha: 0.1),
                          image: _profileImageBase64 != null && _profileImageBase64!.isNotEmpty
                              ? DecorationImage(
                                  image: MemoryImage(base64Decode(_profileImageBase64!)),
                                  fit: BoxFit.cover,
                                )
                              : null,
                        ),
                        child: (_profileImageBase64 == null || _profileImageBase64!.isEmpty)
                            ? const Icon(Icons.person, size: 60, color: AppColors.primary)
                            : null,
                      ),
                      if (_isUploadingImage)
                        Container(
                          width: 120,
                          height: 120,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: Colors.black.withValues(alpha: 0.4),
                          ),
                          child: const Center(
                            child: CircularProgressIndicator(color: Colors.white),
                          ),
                        )
                      else
                        Positioned(
                          bottom: 0,
                          right: 0,
                          child: Container(
                            padding: const EdgeInsets.all(8),
                            decoration: const BoxDecoration(
                              color: AppColors.primary,
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(Icons.camera_alt, color: Colors.white, size: 20),
                          ),
                        ),
                    ],
                  ),
                ),
                if (_profileImageBase64 != null && _profileImageBase64!.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  TextButton.icon(
                    onPressed: () async {
                      final messenger = ScaffoldMessenger.of(context);
                      setState(() => _profileImageBase64 = null);
                      await context.read<AuthProvider>().updateProfile(
                        name: _nameController.text.trim(),
                        email: _emailController.text.trim(),
                        phone: _phoneController.text.trim(),
                        profileImage: null,
                      );
                      if (mounted) {
                        messenger.showSnackBar(
                          const SnackBar(content: Text('Profile photo removed.')),
                        );
                      }
                    },
                    icon: const Icon(Icons.delete_outline, color: Colors.red, size: 18),
                    label: const Text('Remove Photo', style: TextStyle(color: Colors.red, fontSize: 13)),
                  ),
                ],
                const SizedBox(height: 24),

                // Form Fields
                CustomTextField(
                  controller: _nameController,
                  hintText: 'Full Name',
                  prefixIcon: Icons.person_outline,
                ),
                const SizedBox(height: 16),
                CustomTextField(
                  controller: _emailController,
                  hintText: 'Email Address',
                  prefixIcon: Icons.email_outlined,
                  keyboardType: TextInputType.emailAddress,
                ),
                const SizedBox(height: 16),
                CustomTextField(
                  controller: _phoneController,
                  hintText: 'Phone Number',
                  prefixIcon: Icons.phone_outlined,
                  keyboardType: TextInputType.phone,
                ),
                const SizedBox(height: 32),

                CustomButton(
                  text: 'Save Changes',
                  isLoading: _isSaving,
                  onPressed: _saveProfile,
                ),
                const SizedBox(height: 16),
                TextButton.icon(
                  onPressed: _changePasswordDialog,
                  icon: const Icon(Icons.lock_reset, color: AppColors.primary, size: 18),
                  label: const Text(
                    'Change Password',
                    style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold),
                  ),
                ),
                const SizedBox(height: 8),
                TextButton.icon(
                  onPressed: () {
                    context.read<AuthProvider>().logout();
                    Navigator.popUntil(context, (route) => route.isFirst);
                  },
                  icon: const Icon(Icons.power_settings_new_rounded, color: Colors.redAccent, size: 18),
                  label: const Text(
                    'Log Out',
                    style: TextStyle(color: Colors.redAccent, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
