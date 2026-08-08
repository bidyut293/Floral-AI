import { z } from "zod";

/**
 * Every form on the site validates against one of these, on the client for
 * instant feedback and again inside the server action — the client check is a
 * convenience, the server check is the actual boundary.
 */

const email = z.email({ message: "Please enter a valid email address." }).trim().toLowerCase();

const password = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be under 72 characters.")
  .regex(/[a-z]/, "Include at least one lowercase letter.")
  .regex(/[A-Z]/, "Include at least one uppercase letter.")
  .regex(/[0-9]/, "Include at least one number.");

// Accepts +91 98765 43210, 09876543210, 9876543210 and similar.
const phone = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number.")
  .max(20, "Please enter a valid phone number.")
  .regex(/^[+]?[\d\s()-]{7,20}$/, "Please enter a valid phone number.");

const name = z
  .string()
  .trim()
  .min(2, "Please enter at least 2 characters.")
  .max(80, "That's a little too long.");

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password."),
});

export const signUpSchema = z
  .object({
    fullName: name,
    email,
    password,
    confirmPassword: z.string(),
    acceptTerms: z
      .boolean()
      .refine((value) => value, "Please accept the terms to create an account."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  });

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

export const shippingAddressSchema = z.object({
  fullName: name,
  phone,
  line1: z.string().trim().min(5, "Please enter your street address.").max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Please enter your city.").max(80),
  state: z.string().trim().min(2, "Please enter your state.").max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\s-]{4,10}$/, "Please enter a valid PIN / postal code."),
  country: z.string().trim().min(2).max(60).default("India"),
});

export const paymentMethodSchema = z.enum(["card", "upi", "netbanking", "wallet", "cod"]);

export const checkoutSchema = z.object({
  email,
  address: shippingAddressSchema,
  paymentMethod: paymentMethodSchema,
  notes: z.string().trim().max(500, "Please keep notes under 500 characters.").optional(),
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        name: z.string().min(1),
        variant: z.string().nullable().optional(),
        price: z.number().nonnegative(),
        quantity: z.number().int().positive().max(99),
        image: z.string().nullable().optional(),
      }),
    )
    .min(1, "Your cart is empty."),
});

// ---------------------------------------------------------------------------
// Wholesale / contact / newsletter
// ---------------------------------------------------------------------------

export const wholesaleSchema = z.object({
  contactName: name,
  businessName: z.string().trim().min(2, "Please enter your business name.").max(120),
  email,
  phone,
  city: z.string().trim().max(80).optional().or(z.literal("")),
  country: z.string().trim().min(2).max(60).default("India"),
  categories: z.array(z.string()).min(1, "Please select at least one category."),
  estimatedQty: z
    .number({ message: "Please enter an estimated quantity." })
    .int()
    .min(10, "Wholesale orders start at 10 units.")
    .max(1_000_000),
  targetDate: z.string().optional().or(z.literal("")),
  message: z.string().trim().max(1000, "Please keep it under 1000 characters.").optional(),
});

export const contactSchema = z.object({
  name,
  email,
  subject: z.string().trim().max(140).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (at least 10 characters).")
    .max(2000, "Please keep it under 2000 characters."),
  // Honeypot: real users never fill this; bots usually do.
  website: z.string().max(0, "Submission rejected.").optional().or(z.literal("")),
});

export const newsletterSchema = z.object({ email });

// ---------------------------------------------------------------------------
// Join & learn
// ---------------------------------------------------------------------------

export const applicationSchema = z.object({
  track: z.enum(["work", "learn"]),
  fullName: name,
  email,
  phone,
  city: z.string().trim().max(80).optional().or(z.literal("")),
  country: z.string().trim().min(2).max(60).default("India"),
  optionSlug: z.string().trim().min(1, "Please choose one."),
  skill: z.enum(["none", "beginner", "intermediate", "advanced"]),
  availability: z.string().trim().max(120).optional().or(z.literal("")),
  portfolioUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .or(z.literal(""))
    .refine(
      (value) => !value || /^https?:\/\/.+\..+/.test(value),
      "Please enter a full link starting with http:// or https://",
    ),
  message: z.string().trim().max(1500, "Please keep it under 1500 characters.").optional(),
  // Honeypot — see contactSchema.
  website: z.string().max(0, "Submission rejected.").optional().or(z.literal("")),
});

// ---------------------------------------------------------------------------

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type WholesaleInput = z.infer<typeof wholesaleSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;

/** Flattens a ZodError into the `{ field: [messages] }` shape forms expect. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    (result[key] ??= []).push(issue.message);
  }
  return result;
}
