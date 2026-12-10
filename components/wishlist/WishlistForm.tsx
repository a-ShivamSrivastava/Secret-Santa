"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Send, CheckCircle2, AlertCircle } from "lucide-react";
import {
  ITEM_MAX_LENGTH,
  MAX_WISHLIST_ITEMS,
  NAME_MAX_LENGTH,
  wishlistFormSchema,
  type WishlistFormValues,
} from "@/lib/validations/wishlist";
import type { Wishlist } from "@/types/wishlist";
import {
  BellIcon,
  CandyCaneIcon,
  GiftBoxIcon,
} from "@/components/christmas/FestiveDecorations";

interface WishlistFormProps {
  onWishlistCreated: (wishlist: Wishlist) => void;
}

export function WishlistForm({ onWishlistCreated }: WishlistFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedWishlist, setSubmittedWishlist] = useState<Wishlist | null>(
    null
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WishlistFormValues>({
    resolver: zodResolver(wishlistFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      items: [{ value: "" }],
      website: "",
    },
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const canAddMore = fields.length < MAX_WISHLIST_ITEMS;

  const onSubmit = async (values: WishlistFormValues) => {
    setSubmitError(null);

    try {
      const response = await fetch("/api/wishlists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          items: values.items.map((item) => item.value.trim()),
          website: values.website ?? "",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setSubmitError(
          data.error ||
            "We couldn't send your wishlist to Santa right now. Please try again."
        );
        return;
      }

      if (data.wishlist) {
        setSubmittedWishlist(data.wishlist);
        onWishlistCreated(data.wishlist);
        reset({
          firstName: "",
          lastName: "",
          items: [{ value: "" }],
          website: "",
        });
      }
    } catch {
      setSubmitError(
        "Unable to reach Santa's workshop. Please check your connection and try again."
      );
    }
  };

  const handleSendAnother = () => {
    setSubmittedWishlist(null);
    setSubmitError(null);
  };

  return (
    <section
      id="create-wishlist"
      aria-labelledby="wishlist-form-heading"
      className="relative z-20 mx-auto max-w-2xl px-4 py-12 sm:px-6"
    >
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#FDE68A]/50 bg-[#FFFDF9] p-6 sm:p-10 text-slate-900 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        {/* Festive top ribbon */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-2.5 bg-gradient-to-r from-[#C81D25] via-[#F59E0B] to-[#14532D]"
        />

        <div className="flex items-center justify-between gap-4 mb-6 pt-1">
          <div className="flex items-center gap-3">
            <GiftBoxIcon className="w-10 h-10 shrink-0" />
            <div>
              <h2
                id="wishlist-form-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#991B1B]"
              >
                Dear Santa, Here&apos;s My Wishlist!
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Add your name and up to 4 wishes. Once sent, it will float in
                the sky for everyone to see.
              </p>
            </div>
          </div>
          <CandyCaneIcon className="hidden sm:block w-9 h-9 shrink-0" />
        </div>

        {submittedWishlist ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-6 text-center"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#14532D] text-white">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14532D]">
              Your wishlist has been sent to Santa! Merry Christmas!
            </h3>
            <p className="mt-2 text-sm text-emerald-900/80">
              Look up at the floating sky—{submittedWishlist.firstName}{" "}
              {submittedWishlist.lastName}&apos;s wishes are now live!
            </p>
            <button
              type="button"
              onClick={handleSendAnother}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C81D25] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#DC2626] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C81D25] focus-visible:ring-offset-2"
            >
              <BellIcon className="w-4 h-4" />
              <span>Write Another Wishlist</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
            {/* Honeypot field for anti-spam */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle
                  className="h-5 w-5 shrink-0 text-[#C81D25] mt-0.5"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </div>
            )}

            {/* Personal Information */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
                Personal Information
              </legend>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    First Name <span className="text-[#C81D25]">*</span>
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    maxLength={NAME_MAX_LENGTH}
                    autoComplete="given-name"
                    placeholder="e.g. Clara"
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={
                      errors.firstName ? "firstName-error" : undefined
                    }
                    {...register("firstName")}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-[#C81D25] focus:outline-none focus:ring-2 focus:ring-[#C81D25]/25"
                  />
                  {errors.firstName && (
                    <p
                      id="firstName-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#C81D25]"
                    >
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Last Name <span className="text-[#C81D25]">*</span>
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    maxLength={NAME_MAX_LENGTH}
                    autoComplete="family-name"
                    placeholder="e.g. Evergreen"
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={
                      errors.lastName ? "lastName-error" : undefined
                    }
                    {...register("lastName")}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-[#C81D25] focus:outline-none focus:ring-2 focus:ring-[#C81D25]/25"
                  />
                  {errors.lastName && (
                    <p
                      id="lastName-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#C81D25]"
                    >
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Wishlist Items */}
            <fieldset className="space-y-3">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
                  Your Wishes ({fields.length}/{MAX_WISHLIST_ITEMS})
                </legend>
                <span className="text-xs text-slate-500">
                  Max {ITEM_MAX_LENGTH} chars each
                </span>
              </div>

              <div className="space-y-3">
                {fields.map((field, index) => {
                  const itemError = errors.items?.[index]?.value;
                  const inputId = `wishlist-item-${index}`;
                  const errorId = `wishlist-item-${index}-error`;

                  return (
                    <div key={field.id} className="space-y-1">
                      <label
                        htmlFor={inputId}
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Wishlist Item {index + 1}{" "}
                        {index === 0 ? (
                          <span className="text-[#C81D25]">*</span>
                        ) : (
                          <span className="text-xs font-normal text-slate-500">
                            (Optional)
                          </span>
                        )}
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          id={inputId}
                          type="text"
                          maxLength={ITEM_MAX_LENGTH}
                          placeholder={
                            index === 0
                              ? "e.g. A cozy knitted sweater"
                              : "Add another holiday wish..."
                          }
                          aria-invalid={Boolean(itemError)}
                          aria-describedby={itemError ? errorId : undefined}
                          {...register(`items.${index}.value`)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/25"
                        />

                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            aria-label={`Remove wishlist item ${index + 1}`}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-[#C81D25] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C81D25]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {itemError && (
                        <p
                          id={errorId}
                          role="alert"
                          className="text-xs font-medium text-[#C81D25]"
                        >
                          {itemError.message}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  disabled={!canAddMore || isSubmitting}
                  onClick={() => {
                    if (canAddMore) {
                      append({ value: "" });
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-[#14532D]/35 bg-emerald-50/50 px-4 py-2.5 text-sm font-semibold text-[#14532D] transition hover:border-[#14532D] hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {canAddMore
                      ? "Add Another Wish"
                      : "Maximum of 4 Wishes Reached"}
                  </span>
                </button>
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#C81D25] px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-[#C81D25]/30 transition hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C81D25] focus-visible:ring-offset-2"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
              <span>
                {isSubmitting ? "Sending to Santa..." : "Submit Wishlist"}
              </span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
