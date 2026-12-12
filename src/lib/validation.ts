import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const addressSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100),
  phone: z.string().min(7, "Enter a valid phone number").max(20),
  street: z.string().min(3, "Street address is required").max(200),
  city: z.string().min(2, "City is required").max(100),
  postalCode: z.string().min(3, "Postal code is required").max(20),
  country: z.string().min(2, "Country is required").max(100),
});

export const productSchema = z.object({
  name: z.string().min(2, "Name is required").max(200),
  slug: z.string().min(2, "Slug is required").max(200).regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  specifications: z.string().max(2000).optional(),
  price: z.number().positive("Price must be greater than 0"),
  compareAtPrice: z.number().positive("Compare-at price must be greater than 0").optional().nullable(),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  categoryId: z.string().min(1, "Choose a category"),
  images: z.array(z.string().url("Each image must be a valid URL")).max(8, "At most 8 images"),
  isActive: z.boolean(),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  slug: z.string().min(2, "Slug is required").max(100).regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens"),
  description: z.string().max(500).optional(),
  image: z.string().url("Image must be a valid URL").optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, "Tell us a little more (at least 5 characters)").max(1000),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(100),
});
