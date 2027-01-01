import { z } from "zod";

const productIdSchema = z.string().trim().min(1).max(128);

export const addCartItemSchema = z
  .object({
    productId: productIdSchema,
    quantity: z.number().int().min(1).max(99).optional(),
  })
  .strict();

export const updateCartItemQuantitySchema = z
  .object({
    productId: productIdSchema,
    quantity: z.number().int().min(1).max(99),
  })
  .strict();

export const removeCartItemSchema = z
  .object({
    productId: productIdSchema,
  })
  .strict();
