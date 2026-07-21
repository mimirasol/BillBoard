import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { PageHeader, Panel, StatusBadge } from "../../components/dashboard/ui";
import { CheckCircle } from "../../components/dashboard/icons";

export default function Profile() {
  const { brand, user, updateUser } = useAuthPlus();
  const { updateBrand } = useData();
  const [saved, setSaved] = useState(false);

  if (!brand || !user) return null;

  const save = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    updateBrand(brand.id, {
      businessName: String(f.get("businessName")),
      ownerName: String(f.get("ownerName")),
      contactNumber: String(f.get("contactNumber")),
      address: String(f.get("address")),
      website: String(f.get("website")),
      facebook: String(f.get("facebook")),
      instagram: String(f.get("instagram")),
      registrationNumber: String(f.get("registrationNumber")),
    });
    const pw = String(f.get("password") || "");
    if (pw) updateUser(user.id, { password: pw });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <PageHeader title="Profile" subtitle="Manage your business information & login." />

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Panel>
          <div className="flex flex-col items-center text-center">
            <img src={brand.logo} alt="" className="h-24 w-24 rounded-2xl border-2 border-ink" />
            <h2 className="display mt-4 text-2xl">{brand.businessName}</h2>
            <p className="text-sm text-ink/55">{brand.ownerName}</p>
            <div className="mt-3"><StatusBadge status={brand.verificationStatus} /></div>
            <div className="mt-4 w-full rounded-xl bg-cloud p-3 text-left text-sm">
              <div className="text-ink/50">Member since</div>
              <div className="font-semibold">{new Date(brand.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
        </Panel>

        <Panel title="Edit details">
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <F label="Business name"><input name="businessName" className="input" defaultValue={brand.businessName} /></F>
              <F label="Owner name"><input name="ownerName" className="input" defaultValue={brand.ownerName} /></F>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <F label="Email (login)"><input className="input bg-cloud" value={brand.email} disabled /></F>
              <F label="Contact number"><input name="contactNumber" className="input" defaultValue={brand.contactNumber} /></F>
            </div>
            <F label="Business address"><input name="address" className="input" defaultValue={brand.address} /></F>
            <div className="grid gap-4 md:grid-cols-2">
              <F label="Website"><input name="website" className="input" defaultValue={brand.website} /></F>
              <F label="Facebook"><input name="facebook" className="input" defaultValue={brand.facebook} /></F>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <F label="Instagram"><input name="instagram" className="input" defaultValue={brand.instagram} /></F>
              <F label="Business reg. number"><input name="registrationNumber" className="input" defaultValue={brand.registrationNumber} /></F>
            </div>
            <div className="border-t-2 border-dashed border-ink/15 pt-4">
              <F label="New password (leave blank to keep)"><input name="password" type="password" className="input" placeholder="••••••••" /></F>
            </div>
            <div className="flex items-center gap-3">
              <button className="btn-primary">Save changes</button>
              {saved && (
                <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
                  <CheckCircle className="h-4 w-4" /> Saved
                </span>
              )}
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}

function useAuthPlus() {
  const { brand, user } = useAuth();
  const { updateUser } = useData();
  return { brand, user, updateUser };
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/50">{label}</span>
      {children}
    </label>
  );
}
