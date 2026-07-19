import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { LogOut, Plus, Trash2 } from "lucide-react";
import { profileSchema, changePasswordSchema, addressSchema } from "../utils/validation.js";
import { useAuthStore } from "../store/authStore.js";
import Button from "../components/Button.jsx";
import FormField, { inputClass } from "../components/FormField.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";

const TABS = ["Profile", "Addresses", "Security"];

export default function ProfilePage() {
  const [tab, setTab] = useState("Profile");
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <Breadcrumbs trail={[{ label: "Profile" }]} />

      <div className="flex items-center gap-4">
        <img src={user.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
        <div>
          <h1 className="text-xl font-bold">{user.firstName} {user.lastName}</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">{user.email}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          <LogOut size={14} /> Logout
        </Button>
      </div>

      <div className="mt-6 flex gap-1 border-b border-neutral-200 dark:border-neutral-800">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t
                ? "border-brand-600 text-brand-600 dark:text-brand-400"
                : "border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="py-6">
        {tab === "Profile" && <ProfileInfoForm user={user} />}
        {tab === "Addresses" && <AddressesTab user={user} />}
        {tab === "Security" && <SecurityTab />}
      </div>
    </div>
  );
}

function ProfileInfoForm({ user }) {
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user.firstName, lastName: user.lastName, email: user.email },
  });

  async function onSubmit(values) {
    const result = await updateProfile(values);
    if (result.ok) toast.success("Profile updated");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <FormField label="First name" error={errors.firstName?.message}>
          <input className={inputClass} {...register("firstName")} />
        </FormField>
        <FormField label="Last name" error={errors.lastName?.message}>
          <input className={inputClass} {...register("lastName")} />
        </FormField>
      </div>
      <FormField label="Email" error={errors.email?.message}>
        <input className={inputClass} {...register("email")} />
      </FormField>
      <Button type="submit" disabled={isSubmitting}>
        Save changes
      </Button>
    </form>
  );
}

function AddressesTab({ user }) {
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const [adding, setAdding] = useState(false);
  const addresses = user.addresses || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(addressSchema), defaultValues: { country: "United States" } });

  async function onAdd(values) {
    const next = [...addresses, { ...values, id: `addr_${Date.now()}` }];
    const result = await updateProfile({ addresses: next });
    if (result.ok) {
      toast.success("Address saved");
      reset();
      setAdding(false);
    }
  }

  async function handleRemove(id) {
    const next = addresses.filter((a) => a.id !== id);
    const result = await updateProfile({ addresses: next });
    if (result.ok) toast.success("Address removed");
  }

  return (
    <div className="space-y-4">
      {addresses.map((addr) => (
        <div key={addr.id} className="flex items-start justify-between rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
          <div>
            <p className="font-medium">{addr.fullName}</p>
            <p className="text-neutral-500 dark:text-neutral-400">
              {addr.line1}
              {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} {addr.zip}, {addr.country}
            </p>
            <p className="text-neutral-500 dark:text-neutral-400">{addr.phone}</p>
          </div>
          <button
            onClick={() => handleRemove(addr.id)}
            aria-label="Remove address"
            className="text-neutral-400 hover:text-red-500"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      {adding ? (
        <form onSubmit={handleSubmit(onAdd)} className="max-w-md space-y-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Full name" error={errors.fullName?.message}>
              <input className={inputClass} {...register("fullName")} />
            </FormField>
            <FormField label="Phone" error={errors.phone?.message}>
              <input className={inputClass} {...register("phone")} />
            </FormField>
          </div>
          <FormField label="Address line 1" error={errors.line1?.message}>
            <input className={inputClass} {...register("line1")} />
          </FormField>
          <FormField label="Address line 2">
            <input className={inputClass} {...register("line2")} />
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="City" error={errors.city?.message}>
              <input className={inputClass} {...register("city")} />
            </FormField>
            <FormField label="State" error={errors.state?.message}>
              <input className={inputClass} {...register("state")} />
            </FormField>
            <FormField label="ZIP" error={errors.zip?.message}>
              <input className={inputClass} {...register("zip")} />
            </FormField>
          </div>
          <FormField label="Country" error={errors.country?.message}>
            <input className={inputClass} {...register("country")} />
          </FormField>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit">Save address</Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" onClick={() => setAdding(true)}>
          <Plus size={14} /> Add address
        </Button>
      )}
    </div>
  );
}

function SecurityTab() {
  const changePassword = useAuthStore((s) => s.changePassword);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values) {
    const result = await changePassword(values);
    if (result.ok) {
      toast.success("Password updated");
      reset();
    } else {
      setError("currentPassword", { message: result.error });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4">
      <FormField label="Current password" error={errors.currentPassword?.message}>
        <input type="password" className={inputClass} {...register("currentPassword")} />
      </FormField>
      <FormField label="New password" error={errors.newPassword?.message}>
        <input type="password" className={inputClass} {...register("newPassword")} />
      </FormField>
      <FormField label="Confirm new password" error={errors.confirmNewPassword?.message}>
        <input type="password" className={inputClass} {...register("confirmNewPassword")} />
      </FormField>
      <Button type="submit" disabled={isSubmitting}>
        Update password
      </Button>
    </form>
  );
}
