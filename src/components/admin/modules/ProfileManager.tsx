"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Card, Input, LoadingIndicator, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { CloudinaryUploader } from "../CloudinaryUploader";
import { ToggleField } from "../ToggleField";

interface ProfilePayload {
  fullName: string;
  firstName: string;
  lastName: string;
  headline: string;
  email: string;
  phone: string;
  showPhonePublicly: boolean;
  location: string;
  availabilityLabel: string;
  isAvailable: boolean;
  photo: {
    url: string;
    publicId: string;
    alt: string;
    focalX: number;
    focalY: number;
  };
}

const EMPTY_PROFILE: ProfilePayload = {
  fullName: "",
  firstName: "",
  lastName: "",
  headline: "",
  email: "",
  phone: "",
  showPhonePublicly: false,
  location: "",
  availabilityLabel: "",
  isAvailable: true,
  photo: { url: "", publicId: "", alt: "", focalX: 56, focalY: 26 },
};

export function ProfileManager() {
  const { pushToast } = useToast();
  const [form, setForm] = useState<ProfilePayload>(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<ProfilePayload | null>("/api/admin/profile").then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setForm({
          ...EMPTY_PROFILE,
          ...res.data,
          photo: { ...EMPTY_PROFILE.photo, ...(res.data.photo ?? {}) },
        });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await adminFetch<ProfilePayload>("/api/admin/profile", {
      method: "PATCH",
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      pushToast(res.message || "Profile saved", "success");
    } else {
      pushToast(res.error || "Failed to save profile", "error");
    }
  };

  if (loading) return <LoadingIndicator label="Loading profile..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Profile ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Profile & Portrait
          </h1>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save Profile</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
            <Input
              label="Headline / Role"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              required
            />
            <Input
              label="First Name"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              label="Phone (Private by default)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              label="Availability Label"
              value={form.availabilityLabel}
              onChange={(e) =>
                setForm({ ...form, availabilityLabel: e.target.value })
              }
            />
          </div>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <ToggleField
              label="Show Phone Publicly"
              description="Off by default for privacy."
              checked={form.showPhonePublicly}
              onChange={(checked) =>
                setForm({ ...form, showPhonePublicly: checked })
              }
            />
            <ToggleField
              label="Show Availability Badge"
              description="Displays status pill in the Hero."
              checked={form.isAvailable}
              onChange={(checked) => setForm({ ...form, isAvailable: checked })}
            />
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-4">
          <h2 className="font-mono text-sm font-semibold text-fg-primary">
            Portrait Photo
          </h2>
          {form.photo.url && (
            <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl border border-border-default bg-surface-elevated">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.photo.url}
                alt={form.photo.alt || "Profile portrait"}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: `${form.photo.focalX}% ${form.photo.focalY}%`,
                }}
              />
            </div>
          )}

          <CloudinaryUploader
            folder="profile"
            label="Upload Portrait"
            onUploaded={(asset) =>
              setForm({
                ...form,
                photo: {
                  ...form.photo,
                  url: asset.secureUrl,
                  publicId: asset.publicId,
                },
              })
            }
          />

          <Input
            label="Alt Text"
            value={form.photo.alt}
            onChange={(e) =>
              setForm({ ...form, photo: { ...form.photo, alt: e.target.value } })
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Focal X (%)"
              type="number"
              min={0}
              max={100}
              value={form.photo.focalX}
              onChange={(e) =>
                setForm({
                  ...form,
                  photo: { ...form.photo, focalX: Number(e.target.value) || 0 },
                })
              }
            />
            <Input
              label="Focal Y (%)"
              type="number"
              min={0}
              max={100}
              value={form.photo.focalY}
              onChange={(e) =>
                setForm({
                  ...form,
                  photo: { ...form.photo, focalY: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
        </Card>
      </div>
    </form>
  );
}
