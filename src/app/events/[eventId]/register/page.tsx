'use client';

import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { User, IdCard, Phone, Mail, ArrowRight, Loader2, AlertCircle } from "lucide-react";

export default function EventRegisterPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.eventId as string;
  
  const [formData, setFormData] = useState({
    fullName: "",
    registrationNumber: "",
    phoneNumber: "",
    email: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear validation error when user types
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = "Registration number is required.";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required.";
    } else if (formData.phoneNumber.trim().length < 5) {
      newErrors.phoneNumber = "Please enter a valid phone number.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, eventId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      // Redirect to success page
      router.push(`/register/success?hash=${data.hash}`);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto py-2">
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold text-white tracking-tight">
            Attendee Registration
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Submit details to register and obtain a unique access pass for this event.
          </p>
        </div>

        <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md shadow-2xl relative overflow-hidden">
          {apiError && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Registration Failed</p>
                <p className="text-xs mt-0.5 text-red-455">{apiError}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="h-4.5 w-4.5" />
                </div>
                <input
                  type="text"
                  name="fullName"
                  id="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="John Doe"
                  className={`block w-full rounded-lg border bg-slate-950/80 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 ${
                    errors.fullName
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-800 focus:border-teal-500 focus:ring-teal-500"
                  }`}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1.5 text-xs text-red-400">{errors.fullName}</p>
              )}
            </div>

            {/* Registration Number */}
            <div>
              <label htmlFor="registrationNumber" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Registration Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <IdCard className="h-4.5 w-4.5" />
                </div>
                <input
                  type="text"
                  name="registrationNumber"
                  id="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="e.g. REG-10029"
                  className={`block w-full rounded-lg border bg-slate-950/80 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 ${
                    errors.registrationNumber
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-800 focus:border-teal-500 focus:ring-teal-500"
                  }`}
                />
              </div>
              {errors.registrationNumber && (
                <p className="mt-1.5 text-xs text-red-400">{errors.registrationNumber}</p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phoneNumber" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Phone className="h-4.5 w-4.5" />
                </div>
                <input
                  type="tel"
                  name="phoneNumber"
                  id="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="+1 (555) 000-0000"
                  className={`block w-full rounded-lg border bg-slate-950/80 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 ${
                    errors.phoneNumber
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-800 focus:border-teal-500 focus:ring-teal-500"
                  }`}
                />
              </div>
              {errors.phoneNumber && (
                <p className="mt-1.5 text-xs text-red-400">{errors.phoneNumber}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4.5 w-4.5" />
                </div>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="you@example.com"
                  className={`block w-full rounded-lg border bg-slate-950/80 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 ${
                    errors.email
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-800 focus:border-teal-500 focus:ring-teal-500"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-semibold rounded-lg text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-400/20 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Complete Registration
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
