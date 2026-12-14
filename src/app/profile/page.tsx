"use client";

import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { updateMyProfile, STATUS } from "@/store/authSlice";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  STATUS as ADDRESS_STATUS,
  type AddressPayload,
  type UserAddress,
} from "@/store/addressSlice";
import {
  getKidProfiles,
  createKidProfile,
  updateKidProfile,
  deleteKidProfile,
  type KidProfile as KidProfileItem,
} from "@/store/kidsProfileSlice";
import Image from "next/image";
import Link from "next/link";
import {
  Baby,
  Plus,
  ArrowLeft,
  ShieldCheck,
  X,
  Upload,
  User,
  Mail,
  Phone,
  Trash2,
  Check,
  AlertTriangle,
  Sparkles,
  Camera,
  Package,
  MapPin,
  Edit2,
  Home,
  Briefcase,
  Loader2,
} from "lucide-react";
import { useScrollLock } from "@/lib/scroll-lock";

export interface KidProfile {
  id: string;
  name: string;
  relation: string;
  age: string;
  size: string;
  gender: "Girl" | "Boy";
  avatar: string;
}

const DEMO_KIDS: KidProfile[] = [
  {
    id: "k1",
    name: "Rhea",
    relation: "Daughter",
    age: "8 Months",
    size: "6-12M",
    gender: "Girl",
    avatar: "/assets/temp/review-baby1.webp",
  },
  {
    id: "k2",
    name: "Kabir",
    relation: "Son",
    age: "3 Years",
    size: "3-4Y",
    gender: "Boy",
    avatar: "/assets/temp/review-photo3.webp",
  },
];

export default function ProfilePage() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, status } = useSelector((state: RootState) => state.auth);
  const isSaving = status === STATUS.LOADING;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isProfileLoading = mounted && isAuthenticated && !user && status !== STATUS.ERROR;
  const { kids, saving: kidSaving } = useSelector(
    (state: RootState) => state.kidsProfile
  );
  const [selectedKidId, setSelectedKidId] = useState<string>("");

  // Profile Form State
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileAvatar, setProfileAvatar] = useState("");
  const [profileAvatarFile, setProfileAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name && user.name !== "Baha Parent" ? user.name : "");
    setProfileEmail(user.email || "");
    setProfilePhone(user.phone || "");
    setProfileAvatar(user.image || "");
  }, [user]);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const profileAvatarInputRef = useRef<HTMLInputElement>(null);

  // Add / Edit Child Modal State
  const [isAddChildOpen, setIsAddChildOpen] = useState(false);
  const [editingKidId, setEditingKidId] = useState<string | null>(null);
  const [deletingKid, setDeletingKid] = useState<KidProfileItem | null>(null);
  const [kidDeleting, setKidDeleting] = useState(false);
  const [newChildName, setNewChildName] = useState("");
  const [newChildAge, setNewChildAge] = useState("");
  const [newChildGender, setNewChildGender] = useState<"Girl" | "Boy">("Girl");
  const [newChildRelation, setNewChildRelation] = useState("Daughter");
  const [newChildSize, setNewChildSize] = useState("6-12M");
  const [newChildImage, setNewChildImage] = useState<string | null>(null);
  const [newChildImageFile, setNewChildImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete Account Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");

  // Saved Addresses State
  const {
    addresses,
    status: addressStatus,
    saving: addressSaving,
  } = useSelector((state: RootState) => state.address);
  const addressesLoading = addressStatus === ADDRESS_STATUS.LOADING;
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [deletingAddress, setDeletingAddress] = useState<UserAddress | null>(null);
  const [addressDeleting, setAddressDeleting] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressType, setAddressType] = useState<"home" | "office" | "other">("home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [isDefaultAddr, setIsDefaultAddr] = useState(false);

  useScrollLock(
    isAddChildOpen ||
      isDeleteModalOpen ||
      isAddressModalOpen ||
      Boolean(deletingAddress) ||
      Boolean(deletingKid)
  );

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getAddresses());
      dispatch(getKidProfiles());
    }
  }, [dispatch, isAuthenticated]);

  const openAddAddressModal = () => {
    setEditingAddressId(null);
    setAddressType("home");
    setAddrName(user?.name && user.name !== "Baha Parent" ? user.name : "");
    setAddrPhone(user?.phone || "");
    setAddressLine1("");
    setAddressLine2("");
    setCity("");
    setStateName("");
    setPinCode("");
    setIsDefaultAddr(addresses.length === 0);
    setIsAddressModalOpen(true);
  };

  const openEditAddressModal = (addr: UserAddress) => {
    setEditingAddressId(addr._id);
    setAddressType(addr.addressType || "home");
    setAddrName(addr.name || "");
    setAddrPhone(addr.phone || "");
    setAddressLine1(addr.addressLine1 || "");
    setAddressLine2(addr.addressLine2 || "");
    setCity(addr.city || "");
    setStateName(addr.state || "");
    setPinCode(addr.pinCode || "");
    setIsDefaultAddr(Boolean(addr.isDefault));
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addressSaving) return;
    const payload: AddressPayload = {
      addressType,
      name: addrName.trim(),
      phone: addrPhone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pinCode: pinCode.trim(),
      isDefault: isDefaultAddr,
    };
    const ok = editingAddressId
      ? await dispatch(updateAddress(editingAddressId, payload))
      : await dispatch(createAddress(payload));
    if (ok) {
      setIsAddressModalOpen(false);
    }
  };

  const handleConfirmDeleteAddress = async () => {
    if (!deletingAddress || addressDeleting) return;
    setAddressDeleting(true);
    await dispatch(deleteAddress(deletingAddress._id));
    setAddressDeleting(false);
    setDeletingAddress(null);
  };

  const handleSetDefaultAddress = async (id: string) => {
    await dispatch(updateAddress(id, { isDefault: true }));
  };

  const selectedKid = kids.find((k) => k._id === selectedKidId) || kids[0];

  const handleProfileAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfileAvatar(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const fd = new FormData();
    fd.append("name", profileName);
    fd.append("email", profileEmail);
    fd.append("phone", profilePhone);
    if (profileAvatarFile) {
      fd.append("image", profileAvatarFile);
    }
    const ok = await dispatch(updateMyProfile(fd));
    if (ok) {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  const handleChildImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewChildImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewChildImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddChildModal = () => {
    setEditingKidId(null);
    setNewChildName("");
    setNewChildAge("");
    setNewChildGender("Girl");
    setNewChildRelation("Daughter");
    setNewChildSize("6-12M");
    setNewChildImage(null);
    setNewChildImageFile(null);
    setIsAddChildOpen(true);
  };

  const openEditChildModal = (kid: KidProfileItem) => {
    setEditingKidId(kid._id);
    setNewChildName(kid.name || "");
    setNewChildAge(kid.age || "");
    setNewChildGender(kid.gender || "Girl");
    setNewChildRelation(kid.relation || "Daughter");
    setNewChildSize(kid.size || "6-12M");
    setNewChildImage(kid.avatar || null);
    setNewChildImageFile(null);
    setIsAddChildOpen(true);
  };

  const handleSaveChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kidSaving) return;
    if (!newChildName.trim() || !newChildAge.trim()) {
      alert("Please enter the child's name and age.");
      return;
    }

    const fd = new FormData();
    fd.append("name", newChildName.trim());
    fd.append("relation", newChildRelation);
    fd.append("age", newChildAge.trim());
    fd.append("size", newChildSize);
    fd.append("gender", newChildGender);
    if (newChildImageFile) {
      fd.append("avatar", newChildImageFile);
    }

    const ok = editingKidId
      ? await dispatch(updateKidProfile(editingKidId, fd))
      : await dispatch(createKidProfile(fd));
    if (ok) {
      setEditingKidId(null);
      setNewChildName("");
      setNewChildAge("");
      setNewChildImage(null);
      setNewChildImageFile(null);
      setIsAddChildOpen(false);
    }
  };

  const handleConfirmDeleteKid = async () => {
    if (!deletingKid || kidDeleting) return;
    setKidDeleting(true);
    await dispatch(deleteKidProfile(deletingKid._id));
    setKidDeleting(false);
    setDeletingKid(null);
  };

  const handleConfirmDeleteAccount = () => {
    if (deleteConfirmationText !== "DELETE") {
      alert('Please type "DELETE" to confirm account deletion.');
      return;
    }
    alert("Account deletion request submitted. Logging you out...");
    window.location.href = "/";
  };

  if (isProfileLoading) {
    return (
      <div className="min-h-screen bg-[#fffcf6] pt-28 sm:pt-32 pb-48 sm:pb-32 lg:pb-24 font-secondary">
        <div
          className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-pulse"
          aria-label="Loading profile"
        >
          {/* Breadcrumb & Header Skeleton */}
          <div className="h-4 w-36 rounded-full bg-[#EFE8D8]" />
          <div className="pb-4 border-b border-[#E7DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-9 w-72 rounded-xl bg-[#EFE8D8]" />
              <div className="h-4 w-96 max-w-full rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="h-9 w-56 rounded-full bg-[#EFE8D8]" />
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 1: Account Details Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E7DEC8]">
              <div className="w-9 h-9 rounded-2xl bg-[#EFE8D8]" />
              <div className="space-y-1.5">
                <div className="h-5 w-36 rounded bg-[#EFE8D8]" />
                <div className="h-3 w-56 rounded bg-[#EFE8D8]" />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-[#EFE8D8] shrink-0" />
              <div className="space-y-2">
                <div className="h-4 w-28 rounded bg-[#EFE8D8]" />
                <div className="h-3 w-44 rounded bg-[#EFE8D8]" />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-2">
                  <div className="h-3 w-24 rounded bg-[#EFE8D8]" />
                  <div className="h-11 w-full rounded-2xl bg-[#EFE8D8]" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              ))}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="flex justify-end">
              <div className="h-10 w-44 rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 2: Kids Profiles Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#EFE8D8]" />
                <div className="space-y-1.5">
                  <div className="h-5 w-32 rounded bg-[#EFE8D8]" />
                  <div className="h-3 w-64 max-w-full rounded bg-[#EFE8D8]" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              <div className="h-9 w-28 rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 rounded-3xl bg-[#FAF8E8] border border-[#E7DEC8]" />
              ))}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 3: Saved Addresses Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#EFE8D8]" />
                <div className="space-y-1.5">
                  <div className="h-5 w-36 rounded bg-[#EFE8D8]" />
                  <div className="h-3 w-60 max-w-full rounded bg-[#EFE8D8]" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              <div className="h-9 w-32 rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-40 rounded-3xl bg-[#FAF8E8] border border-[#E7DEC8]" />
              ))}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 4: Danger Zone Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-rose-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-36 rounded bg-[#EFE8D8]" />
              <div className="h-3.5 w-80 max-w-full rounded bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="h-10 w-40 rounded-full bg-[#EFE8D8]" />
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
        {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffcf6] pt-28 sm:pt-32 pb-48 sm:pb-32 lg:pb-24 font-secondary">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb / Back button */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-500 mb-6 font-jost">
          <Link
            href="/"
            className="flex items-center gap-1.5 hover:text-[#0D03AE] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-neutral-800">My Account</span>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

        {/* Page Title & Tagline */}
        <div className="mb-8 pb-4 border-b border-[#E7DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-primary text-3xl sm:text-4xl text-neutral-900">
              Account &amp; Family Settings
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1 font-jost">
              Manage your personal profile details, baby sizing profiles, and account preferences.
            </p>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          <Link
            href="/orders"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF8E8] hover:bg-[#0D03AE] border border-[#E7DEC8] hover:border-[#0D03AE] text-neutral-800 hover:text-white text-xs font-bold transition-all shadow-2xs font-jost self-start sm:self-auto group"
          >
            <Package className="w-3.5 h-3.5 text-[#0D03AE] group-hover:text-white transition-colors" />
            <span>My Orders &amp; Delivery History &rarr;</span>
          </Link>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

        <div className="space-y-8 font-jost">
          {/* Section 1: Profile Edit View */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8] mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#0D03AE] text-white flex items-center justify-center">
                  <User className="w-4 h-4" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <h2 className="font-bold text-lg text-neutral-900">Profile Details</h2>
                  <p className="text-xs text-neutral-500">
                    Update your personal contact information
                  </p>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {savedSuccess && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold animate-in fade-in">
                  <Check className="w-3.5 h-3.5" />
                  <span>Changes Saved</span>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              )}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Avatar Edit Row */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#0D03AE] bg-[#FAF8E8] shrink-0 group flex items-center justify-center">
                  {profileAvatar ? (
                    <Image
                      src={profileAvatar}
                      alt={profileName || "Profile"}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-neutral-400" />
                  )}
                  <div
                    onClick={() => profileAvatarInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer text-white"
                  >
                    <Camera className="w-5 h-5" />
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                <div>
                  <button
                    type="button"
                    onClick={() => profileAvatarInputRef.current?.click()}
                    className="px-4 py-1.5 rounded-full bg-[#FFFBF0] border border-[#E7DEC8] hover:border-[#0D03AE] text-xs font-bold text-neutral-800 hover:text-[#0D03AE] transition-colors cursor-pointer"
                  >
                    Change Avatar
                  </button>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    JPG, PNG or WEBP up to 5MB
                  </p>
                  <input
                    ref={profileAvatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfileAvatarChange}
                    className="hidden"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {/* Form Input Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-[#0D03AE] focus:bg-[#FFFBF0] transition-all"
                    />
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-[#0D03AE] focus:bg-[#FFFBF0] transition-all"
                    />
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={profilePhone}
                      readOnly
                      className="w-full bg-[#F3EFE2] border border-[#E7DEC8] rounded-2xl pl-10 pr-4 py-2.5 text-sm text-neutral-500 cursor-not-allowed outline-none"
                    />
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Membership Tier
                  </label>
                  <div className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm font-bold text-[#DC5513] flex items-center justify-between">
                    <span>Standard Member</span>
                    <span className="text-[11px] text-neutral-500 font-normal">
                      0 Coins Available
                    </span>
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {/* Save Profile Button */}
              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-full bg-[#0D03AE] text-white hover:bg-[#DC5513] disabled:opacity-60 disabled:cursor-not-allowed text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Profile Changes</span>
                  )}
                </button>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            </form>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 2: Kids Profiles View */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8] mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#FFF8E0] text-[#DC5513] border border-[#FED174]/60 flex items-center justify-center">
                  <Baby className="w-4.5 h-4.5" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <h2 className="font-bold text-lg text-neutral-900">Kids Profiles</h2>
                  <p className="text-xs text-neutral-500">
                    Get tailored age and size recommendations for each little one
                  </p>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <button
                type="button"
                onClick={openAddChildModal}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D03AE] text-white hover:bg-[#DC5513] text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Child</span>
              </button>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            {/* Kids Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4.5">
              {kids.map((kid) => {
                const isSelected = selectedKidId === kid._id;

                if (isProfileLoading) {
    return (
      <div className="min-h-screen bg-[#fffcf6] pt-28 sm:pt-32 pb-48 sm:pb-32 lg:pb-24 font-secondary">
        <div
          className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-pulse"
          aria-label="Loading profile"
        >
          {/* Breadcrumb & Header Skeleton */}
          <div className="h-4 w-36 rounded-full bg-[#EFE8D8]" />
          <div className="pb-4 border-b border-[#E7DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-9 w-72 rounded-xl bg-[#EFE8D8]" />
              <div className="h-4 w-96 max-w-full rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="h-9 w-56 rounded-full bg-[#EFE8D8]" />
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 1: Account Details Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E7DEC8]">
              <div className="w-9 h-9 rounded-2xl bg-[#EFE8D8]" />
              <div className="space-y-1.5">
                <div className="h-5 w-36 rounded bg-[#EFE8D8]" />
                <div className="h-3 w-56 rounded bg-[#EFE8D8]" />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-[#EFE8D8] shrink-0" />
              <div className="space-y-2">
                <div className="h-4 w-28 rounded bg-[#EFE8D8]" />
                <div className="h-3 w-44 rounded bg-[#EFE8D8]" />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-2">
                  <div className="h-3 w-24 rounded bg-[#EFE8D8]" />
                  <div className="h-11 w-full rounded-2xl bg-[#EFE8D8]" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              ))}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="flex justify-end">
              <div className="h-10 w-44 rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 2: Kids Profiles Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#EFE8D8]" />
                <div className="space-y-1.5">
                  <div className="h-5 w-32 rounded bg-[#EFE8D8]" />
                  <div className="h-3 w-64 max-w-full rounded bg-[#EFE8D8]" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              <div className="h-9 w-28 rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 rounded-3xl bg-[#FAF8E8] border border-[#E7DEC8]" />
              ))}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 3: Saved Addresses Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#EFE8D8]" />
                <div className="space-y-1.5">
                  <div className="h-5 w-36 rounded bg-[#EFE8D8]" />
                  <div className="h-3 w-60 max-w-full rounded bg-[#EFE8D8]" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
              <div className="h-9 w-32 rounded-full bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-40 rounded-3xl bg-[#FAF8E8] border border-[#E7DEC8]" />
              ))}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 4: Danger Zone Skeleton */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-rose-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-36 rounded bg-[#EFE8D8]" />
              <div className="h-3.5 w-80 max-w-full rounded bg-[#EFE8D8]" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            <div className="h-10 w-40 rounded-full bg-[#EFE8D8]" />
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
        {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    );
  }

  return (
                  <div
                    key={kid._id}
                    className={`p-4 rounded-2xl border transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? "bg-[#FFF8E0] border-[#0D03AE] shadow-xs ring-2 ring-[#0D03AE]/20"
                        : "bg-[#FAF8E8] border-[#E7DEC8]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-[#E7DEC8] shrink-0 bg-white">
                          <Image
                            src={kid.avatar}
                            alt={kid.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-base text-neutral-900">
                              {kid.name}
                            </h3>
                            <span className="text-[10px] uppercase font-bold text-neutral-500 bg-white/70 px-2 py-0.5 rounded-full border border-[#E7DEC8]">
                              {kid.relation}
                            </span>
                            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                          <p className="text-xs text-neutral-600 mt-1">
                            Age: <strong>{kid.age}</strong> &bull; Gender: {kid.gender}
                          </p>
                          <p className="text-xs text-[#0D03AE] font-bold mt-0.5">
                            Recommended Size: {kid.size}
                          </p>
                          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                        {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                      {/* Edit & Remove Kid Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditChildModal(kid)}
                          className="p-1.5 rounded-full text-neutral-500 hover:text-[#0D03AE] hover:bg-white transition-colors cursor-pointer"
                          title="Edit child"
                          aria-label="Edit child"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingKid(kid)}
                          className="p-1.5 rounded-full text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Remove child"
                          aria-label="Remove child"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                    <div className="mt-4 pt-3 border-t border-[#E7DEC8]/60 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedKidId(kid._id)}
                        className={`text-xs font-bold cursor-pointer transition-colors ${
                          isSelected
                            ? "text-[#0D03AE]"
                            : "text-neutral-600 hover:text-[#0D03AE]"
                        }`}
                      >
                        {isSelected ? "Active Child Selected" : "Set as Active Child"}
                      </button>

                      <Link
                        href={`/products?size=${encodeURIComponent(kid.size)}`}
                        className="text-xs font-bold text-[#DC5513] hover:underline"
                      >
                        Shop {kid.size} &rarr;
                      </Link>
                      {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                );
              })}
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 3: Saved Addresses */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-[#E7DEC8] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8] mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#FFF8E0] text-[#DC5513] border border-[#FED174]/60 flex items-center justify-center">
                  <MapPin className="w-4.5 h-4.5" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <h2 className="font-bold text-lg text-neutral-900">Saved Addresses</h2>
                  <p className="text-xs text-neutral-500">
                    Manage your delivery addresses for faster checkout
                  </p>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <button
                type="button"
                onClick={openAddAddressModal}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D03AE] text-white hover:bg-[#DC5513] text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Address</span>
              </button>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            {addressesLoading ? (
              <div className="flex items-center justify-center py-10 text-xs text-neutral-500 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#0D03AE]" />
                <span>Loading saved addresses...</span>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-[#E7DEC8] bg-[#FAF8E8]/50">
                <MapPin className="w-7 h-7 text-neutral-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-neutral-700">No addresses saved yet</p>
                <p className="text-xs text-neutral-500 mt-1 mb-4">
                  Add a home or office address for quick delivery at checkout.
                </p>
                <button
                  type="button"
                  onClick={openAddAddressModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D03AE] text-white hover:bg-[#DC5513] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Your First Address</span>
                </button>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${
                      addr.isDefault
                        ? "bg-[#FFF8E0]/80 border-[#0D03AE]/40 shadow-sm"
                        : "bg-[#FAF8E8] border-[#E7DEC8] hover:border-[#0D03AE]/30"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#E7DEC8] text-[11px] font-bold text-neutral-800 capitalize">
                            {addr.addressType === "office" ? (
                              <Briefcase className="w-3 h-3 text-[#0D03AE]" />
                            ) : (
                              <Home className="w-3 h-3 text-[#DC5513]" />
                            )}
                            {addr.addressType || "home"}
                          </span>
                          {addr.isDefault && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#0D03AE] text-white text-[10px] font-bold">
                              Default
                            </span>
                          )}
                          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditAddressModal(addr)}
                            className="p-1.5 rounded-full text-neutral-500 hover:text-[#0D03AE] hover:bg-white transition-colors cursor-pointer"
                            aria-label="Edit address"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingAddress(addr)}
                            className="p-1.5 rounded-full text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            aria-label="Delete address"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                        {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                      <p className="font-bold text-sm text-neutral-900">{addr.name}</p>
                      <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {addr.city}, {addr.state} - <span className="font-semibold">{addr.pinCode}</span>
                      </p>
                      <p className="text-xs text-neutral-500 mt-1.5 font-medium">
                        Phone: +91 {addr.phone}
                      </p>
                      {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                    {!addr.isDefault && (
                      <div className="mt-4 pt-3 border-t border-[#E7DEC8]/60">
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr._id)}
                          className="text-xs font-bold text-[#0D03AE] hover:text-[#DC5513] transition-colors cursor-pointer"
                        >
                          Set as Default Address
                        </button>
                        {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                    )}
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                ))}
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            )}
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

          {/* Section 4: Delete Account Danger Zone */}
          <div className="bg-[#FFFBF0]/80 rounded-3xl border border-rose-200 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-rose-600 font-bold text-base mb-1">
                  <AlertTriangle className="w-4.5 h-4.5" />
                  <span>Delete Account</span>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <p className="text-xs text-neutral-600 max-w-xl leading-relaxed">
                  Permanently delete your Baha account, including saved kids sizing profiles,
                  coins balance, and past order invoices. This action cannot be undone.
                </p>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmationText("");
                  setIsDeleteModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-full bg-rose-50 border border-rose-300 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-bold transition-all cursor-pointer shrink-0 self-start sm:self-center"
              >
                Delete My Account
              </button>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

        {/* Dedicated Mobile Spacer to prevent overlap with floating bottom nav */}
        <div className="h-24 lg:hidden" aria-hidden="true" />
        {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

      {/* Add Child Modal */}
      {isAddChildOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-jost"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsAddChildOpen(false)}
          />

          {/* Modal Card */}
          <div
            data-lenis-prevent="true"
            className="relative w-full max-w-lg bg-[#fffcf6] rounded-3xl shadow-2xl p-6 sm:p-8 z-10 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto border border-[#E7DEC8]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#FFF8E0] text-[#DC5513] flex items-center justify-center border border-[#E7DEC8]">
                  <Baby className="w-5 h-5" />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <h3 className="font-primary text-xl text-neutral-900">
                    {editingKidId ? "Edit Child Profile" : "Add Child Profile"}
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Get customized size recommendations &amp; style picks.
                  </p>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <button
                type="button"
                onClick={() => setIsAddChildOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF8E8] hover:bg-[#FFF8E0] border border-[#E7DEC8] text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            {/* Form */}
            <form onSubmit={handleSaveChild} className="mt-5 space-y-4">
              {/* Optional Photo Upload */}
              <div className="flex flex-col items-center justify-center pb-2">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative w-20 h-20 rounded-full border-2 border-dashed border-[#0D03AE]/40 hover:border-[#0D03AE] bg-[#FAF8E8] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all group"
                >
                  {newChildImage ? (
                    <Image
                      src={newChildImage}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="w-5 h-5 text-[#0D03AE] group-hover:scale-110 transition-transform mb-1" />
                      <span className="text-[10px] text-neutral-500 font-semibold">
                        Photo (Opt)
                      </span>
                    </>
                  )}
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleChildImageUpload}
                  className="hidden"
                />
                <span className="text-[11px] text-neutral-400 mt-1">
                  Upload baby photo (optional)
                </span>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {/* Name Input */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                  Child&apos;s Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rhea, Kabir, Ananya"
                  value={newChildName}
                  onChange={(e) => setNewChildName(e.target.value)}
                  className="w-full bg-[#FFFBF0] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-[#0D03AE] focus:bg-white focus:ring-2 focus:ring-[#0D03AE]/15 transition-all"
                />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {/* Age / Birthday */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Age / Month <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 8 Months, 2 Years"
                    value={newChildAge}
                    onChange={(e) => setNewChildAge(e.target.value)}
                    className="w-full bg-[#FFFBF0] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-[#0D03AE] focus:bg-white focus:ring-2 focus:ring-[#0D03AE]/15 transition-all"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Recommended Size
                  </label>
                  <select
                    value={newChildSize}
                    onChange={(e) => setNewChildSize(e.target.value)}
                    className="w-full bg-[#FFFBF0] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE] focus:bg-white focus:ring-2 focus:ring-[#0D03AE]/15 transition-all cursor-pointer"
                  >
                    <option value="0-3M">0-3 Months</option>
                    <option value="3-6M">3-6 Months</option>
                    <option value="6-12M">6-12 Months</option>
                    <option value="12-18M">12-18 Months</option>
                    <option value="18-24M">18-24 Months</option>
                    <option value="2-3Y">2-3 Years</option>
                    <option value="3-4Y">3-4 Years</option>
                  </select>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {/* Gender & Relation */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Gender
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Girl", "Boy"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setNewChildGender(g)}
                        className={`py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                          newChildGender === g
                            ? "bg-[#0D03AE] text-white shadow-xs"
                            : "bg-[#FFFBF0] border border-[#E7DEC8] text-neutral-700 hover:bg-[#FAF8E8]"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                    {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Relation
                  </label>
                  <select
                    value={newChildRelation}
                    onChange={(e) => setNewChildRelation(e.target.value)}
                    className="w-full bg-[#FFFBF0] border border-[#E7DEC8] rounded-2xl px-4 py-2 text-sm text-neutral-900 outline-none focus:border-[#0D03AE] focus:bg-white focus:ring-2 focus:ring-[#0D03AE]/15 transition-all cursor-pointer"
                  >
                    <option value="Daughter">Daughter</option>
                    <option value="Son">Son</option>
                    <option value="Niece">Niece</option>
                    <option value="Nephew">Nephew</option>
                    <option value="Grandchild">Grandchild</option>
                  </select>
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E7DEC8]">
                <button
                  type="button"
                  onClick={() => setIsAddChildOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-neutral-600 hover:bg-[#FAF8E8] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#0D03AE] text-white hover:bg-[#DC5513] text-xs font-bold transition-colors cursor-pointer shadow-xs"
                >
                  {kidSaving ? (
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </span>
                  ) : editingKidId ? (
                    "Update Child Profile"
                  ) : (
                    "Save Child Profile"
                  )}
                </button>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            </form>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {isDeleteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 font-jost"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsDeleteModalOpen(false)}
          />

          {/* Modal Card */}
          <div
            data-lenis-prevent="true"
            className="relative w-full max-w-md bg-[#fffcf6] rounded-3xl shadow-2xl p-6 sm:p-8 z-10 animate-in zoom-in-95 duration-200 border border-rose-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Your Account?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              This will permanently erase your profile, saved children&apos;s sizing,
              and 450 Baha Coins. This action cannot be reversed.
            </p>

            <div className="mt-5">
              <label className="block text-[11px] font-bold text-neutral-600 uppercase tracking-wide mb-1.5 text-center">
                Type <strong className="text-rose-600 font-mono font-black">DELETE</strong> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder="DELETE"
                className="w-full bg-[#FFFBF0] border border-rose-300 rounded-2xl px-4 py-2 text-center text-sm font-bold text-rose-600 placeholder:text-neutral-400 outline-none focus:ring-2 focus:ring-rose-500/20"
              />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmationText !== "DELETE"}
                onClick={handleConfirmDeleteAccount}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Confirm Delete
              </button>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
      )}

      {/* Add / Edit Address Modal */}
      {isAddressModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFBF0] border border-[#E7DEC8] rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-primary text-2xl text-neutral-900 mb-1">
              {editingAddressId ? "Edit Address" : "Add New Address"}
            </h3>
            <p className="text-xs text-neutral-500 mb-6">
              Save your delivery details for faster checkout.
            </p>

            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                  Address Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["home", "office", "other"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setAddressType(type)}
                      className={`py-2 rounded-xl text-xs font-bold capitalize border transition-all cursor-pointer ${
                        addressType === type
                          ? "bg-[#0D03AE] text-white border-[#0D03AE]"
                          : "bg-[#FAF8E8] text-neutral-700 border-[#E7DEC8] hover:border-[#0D03AE]/40"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    placeholder="Recipient name"
                    className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile"
                    className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                  Address Line 1
                </label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="House / Flat No., Building, Street"
                  className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                  Address Line 2 (Optional)
                </label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Landmark, Area"
                  className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                />
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="State"
                    className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit PIN"
                    className="w-full bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#0D03AE]"
                  />
                  {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isDefaultAddr}
                  onChange={(e) => setIsDefaultAddr(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0D03AE]"
                />
                <span className="text-xs font-semibold text-neutral-700">
                  Set as my default delivery address
                </span>
              </label>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addressSaving}
                  className="w-1/2 py-2.5 rounded-full bg-[#0D03AE] hover:bg-[#DC5513] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  {addressSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingAddressId ? "Update Address" : "Save Address"}</span>
                  )}
                </button>
                {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            </form>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
      )}

      {/* Delete Address Confirmation Modal */}
      {deletingAddress && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingAddress(null)}
              disabled={addressDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Address?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingAddress.name}</strong>&apos;s{" "}
              <span className="capitalize">{deletingAddress.addressType || "home"}</span> address
              ({deletingAddress.city}, {deletingAddress.pinCode})?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={addressDeleting}
                onClick={() => setDeletingAddress(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={addressDeleting}
                onClick={handleConfirmDeleteAddress}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {addressDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Address</span>
                )}
              </button>
              {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
            {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
          {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
      )}
      {/* Delete Kid Confirmation Modal */}
      {deletingKid && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingKid(null)}
              disabled={kidDeleting}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Delete Child Profile?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingKid.name}</strong>&apos;s sizing
              profile?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={kidDeleting}
                onClick={() => setDeletingKid(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kidDeleting}
                onClick={handleConfirmDeleteKid}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {kidDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
