import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { User, Lock, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { id } from '../../../lib/id';

export default function Edit({ user }) {
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Profile Information Form
    const {
        data: profileData,
        setData: setProfileData,
        put: putProfile,
        processing: profileProcessing,
        errors: profileErrors,
        recentlySuccessful: profileSuccess,
    } = useForm({
        name: user?.name || '',
        email: user?.email || '',
    });

    // Password Update Form
    const {
        data: passwordData,
        setData: setPasswordData,
        put: putPassword,
        processing: passwordProcessing,
        errors: passwordErrors,
        reset: resetPassword,
        recentlySuccessful: passwordSuccess,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e) => {
        e.preventDefault();
        putProfile('/admin/profile', {
            preserveScroll: true,
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        putPassword('/admin/profile/password', {
            preserveScroll: true,
            onSuccess: () => resetPassword(),
        });
    };

    return (
        <AdminLayout title={id.profile.title}>
            <Head title={id.profile.title} />

            <div className="space-y-8 max-w-4xl">
                {/* Page Header */}
                <div>
                    <h1 className="font-serif text-3xl sm:text-4xl text-[#EAFFD0] tracking-tight">
                        {id.profile.title}
                    </h1>
                    <p className="mt-2 text-sm text-[#EAFFD0]/70 max-w-2xl leading-relaxed">
                        {id.profile.subtitle}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    {/* Card 1: Informasi Akun Admin */}
                    <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-3xl p-6 sm:p-8 space-y-6">
                        <div className="flex items-center space-x-3 pb-4 border-b border-[#EAFFD0]/15">
                            <div className="w-10 h-10 rounded-2xl bg-[#224F10]/20 border border-[#B0E454]/40 flex items-center justify-center text-[#B0E454]">
                                <User className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="font-serif text-xl text-[#EAFFD0]">
                                    {id.profile.info_card_title}
                                </h2>
                                <p className="text-xs text-[#EAFFD0]/70">
                                    {id.profile.info_card_subtitle}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitProfile} className="space-y-5">
                            {/* Nama Lengkap */}
                            <div>
                                <label
                                    htmlFor="profile-name"
                                    className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-2"
                                >
                                    {id.profile.name_label} <span className="text-[#B0E454]">*</span>
                                </label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    value={profileData.name}
                                    onChange={(e) => setProfileData('name', e.target.value)}
                                    placeholder={id.profile.name_placeholder}
                                    className={`w-full px-4 py-3 min-h-[44px] rounded-2xl bg-[#0D0D0D] border text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                        profileErrors.name
                                            ? 'border-[#B0E454] focus:border-[#B0E454]'
                                            : 'border-[#EAFFD0]/15 focus:border-[#B0E454]'
                                    }`}
                                />
                                {profileErrors.name && (
                                    <p className="mt-1.5 text-xs text-[#B0E454] flex items-center">
                                        <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                                        {profileErrors.name}
                                    </p>
                                )}
                            </div>

                            {/* Alamat Email */}
                            <div>
                                <label
                                    htmlFor="profile-email"
                                    className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-2"
                                >
                                    {id.profile.email_label} <span className="text-[#B0E454]">*</span>
                                </label>
                                <input
                                    id="profile-email"
                                    type="email"
                                    value={profileData.email}
                                    onChange={(e) => setProfileData('email', e.target.value)}
                                    placeholder={id.profile.email_placeholder}
                                    className={`w-full px-4 py-3 min-h-[44px] rounded-2xl bg-[#0D0D0D] border text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                        profileErrors.email
                                            ? 'border-[#B0E454] focus:border-[#B0E454]'
                                            : 'border-[#EAFFD0]/15 focus:border-[#B0E454]'
                                    }`}
                                />
                                {profileErrors.email && (
                                    <p className="mt-1.5 text-xs text-[#B0E454] flex items-center">
                                        <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                                        {profileErrors.email}
                                    </p>
                                )}
                            </div>

                            {/* Tombol Simpan Profil */}
                            <div className="flex items-center justify-between pt-2">
                                <button
                                    type="submit"
                                    disabled={profileProcessing}
                                    className="px-6 py-3 min-h-[44px] bg-[#224F10] border border-[#B0E454]/40 text-[#EAFFD0] hover:bg-[#B0E454] hover:text-[#0D0D0D] rounded-full text-xs uppercase tracking-wider font-semibold transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {profileProcessing
                                        ? id.profile.saving_profile_button
                                        : id.profile.save_profile_button}
                                </button>

                                {profileSuccess && (
                                    <span className="text-xs text-[#B0E454] flex items-center">
                                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                                        {id.flash.saved}
                                    </span>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Card 2: Perbarui Kata Sandi */}
                    <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-3xl p-6 sm:p-8 space-y-6">
                        <div className="flex items-center space-x-3 pb-4 border-b border-[#EAFFD0]/15">
                            <div className="w-10 h-10 rounded-2xl bg-[#224F10]/20 border border-[#B0E454]/40 flex items-center justify-center text-[#B0E454]">
                                <Lock className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="font-serif text-xl text-[#EAFFD0]">
                                    {id.profile.password_card_title}
                                </h2>
                                <p className="text-xs text-[#EAFFD0]/70">
                                    {id.profile.password_card_subtitle}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitPassword} className="space-y-5">
                            {/* Kata Sandi Saat Ini */}
                            <div>
                                <label
                                    htmlFor="current-password"
                                    className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-2"
                                >
                                    {id.profile.current_password_label} <span className="text-[#B0E454]">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        id="current-password"
                                        type={showCurrentPassword ? 'text' : 'password'}
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData('current_password', e.target.value)}
                                        placeholder={id.profile.current_password_placeholder}
                                        className={`w-full px-4 py-3 pr-12 min-h-[44px] rounded-2xl bg-[#0D0D0D] border text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            passwordErrors.current_password
                                                ? 'border-[#B0E454] focus:border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15 focus:border-[#B0E454]'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        aria-label="Lihat kata sandi"
                                    >
                                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {passwordErrors.current_password && (
                                    <p className="mt-1.5 text-xs text-[#B0E454] flex items-center">
                                        <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                                        {passwordErrors.current_password}
                                    </p>
                                )}
                            </div>

                            {/* Kata Sandi Baru */}
                            <div>
                                <label
                                    htmlFor="new-password"
                                    className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-2"
                                >
                                    {id.profile.new_password_label} <span className="text-[#B0E454]">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        id="new-password"
                                        type={showNewPassword ? 'text' : 'password'}
                                        value={passwordData.password}
                                        onChange={(e) => setPasswordData('password', e.target.value)}
                                        placeholder={id.profile.new_password_placeholder}
                                        className={`w-full px-4 py-3 pr-12 min-h-[44px] rounded-2xl bg-[#0D0D0D] border text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            passwordErrors.password
                                                ? 'border-[#B0E454] focus:border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15 focus:border-[#B0E454]'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        aria-label="Lihat kata sandi"
                                    >
                                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {passwordErrors.password && (
                                    <p className="mt-1.5 text-xs text-[#B0E454] flex items-center">
                                        <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                                        {passwordErrors.password}
                                    </p>
                                )}
                            </div>

                            {/* Konfirmasi Kata Sandi Baru */}
                            <div>
                                <label
                                    htmlFor="confirm-password"
                                    className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-2"
                                >
                                    {id.profile.confirm_password_label} <span className="text-[#B0E454]">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        id="confirm-password"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={passwordData.password_confirmation}
                                        onChange={(e) => setPasswordData('password_confirmation', e.target.value)}
                                        placeholder={id.profile.confirm_password_placeholder}
                                        className="w-full px-4 py-3 pr-12 min-h-[44px] rounded-2xl bg-[#0D0D0D] border border-[#EAFFD0]/15 text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:border-[#B0E454] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        aria-label="Lihat kata sandi"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Tombol Simpan Kata Sandi */}
                            <div className="flex items-center justify-between pt-2">
                                <button
                                    type="submit"
                                    disabled={passwordProcessing}
                                    className="px-6 py-3 min-h-[44px] bg-[#224F10] border border-[#B0E454]/40 text-[#EAFFD0] hover:bg-[#B0E454] hover:text-[#0D0D0D] rounded-full text-xs uppercase tracking-wider font-semibold transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {passwordProcessing
                                        ? id.profile.saving_password_button
                                        : id.profile.save_password_button}
                                </button>

                                {passwordSuccess && (
                                    <span className="text-xs text-[#B0E454] flex items-center">
                                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                                        {id.flash.updated}
                                    </span>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
