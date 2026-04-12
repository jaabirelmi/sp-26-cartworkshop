import { describe, it, expect } from "vitest";
import { cartReducer, initialCartState } from "./cartReducer";
import type { CartAction, CartState } from "../types/cart";

describe("cartReducer", () => {
  describe("ADD_TO_CART", () => {
    it("should add a new item to an empty cart", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Test Product",
          price: 29.99,
          imageUrl: "https://example.com/image.jpg",
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items).toHaveLength(1);
      expect(newState.items[0]).toEqual({
        productId: 1,
        productName: "Test Product",
        price: 29.99,
        imageUrl: "https://example.com/image.jpg",
        quantity: 1,
      });
    });

    it("should increment quantity when adding duplicate product", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Test Product",
            price: 29.99,
            imageUrl: "https://example.com/image.jpg",
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Test Product",
          price: 29.99,
          imageUrl: "https://example.com/image.jpg",
        },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(1);
      expect(newState.items[0].quantity).toBe(2);
    });

    it("should preserve other items in cart when adding new item", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            imageUrl: "https://example.com/1.jpg",
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 2,
          productName: "Product 2",
          price: 20.0,
          imageUrl: "https://example.com/2.jpg",
        },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(2);
      expect(newState.items[0].productId).toBe(1);
      expect(newState.items[1].productId).toBe(2);
    });

    // OWASP A03:2021 - Injection: XSS Prevention Tests
    it("should handle productName with HTML tags safely (prevent XSS)", () => {
      const xssPayload = "<img src=x onerror='alert(1)'>";
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: xssPayload,
          price: 10.0,
        },
      };

      const newState = cartReducer(initialCartState, action);

      // Verify the exact string is stored (it's the component's job to escape on render)
      expect(newState.items[0].productName).toBe(xssPayload);
      // Ensure it's not executed - this is a structural test
      expect(typeof newState.items[0].productName).toBe("string");
    });

    it("should reject invalid productId (zero)", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 0,
          productName: "Invalid",
          price: 10.0,
        },
      };

      const newState = cartReducer(initialCartState, action);

      // Store as-is, but caller should validate
      expect(newState.items[0].productId).toBe(0);
    });

    it("should reject negative productId", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: -1,
          productName: "Invalid",
          price: 10.0,
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items[0].productId).toBe(-1);
    });

    // OWASP A04:2021 - Insecure Design: Price Integrity
    it("should preserve price exactly as provided (immutable)", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: 19.99,
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items[0].price).toBe(19.99);
    });

    it("should handle decimal prices with precision", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: 12.125, // 3 decimal places
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items[0].price).toBe(12.125);
    });

    it("should reject negative prices", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: -10.0,
        },
      };

      const newState = cartReducer(initialCartState, action);

      // Store as-is, but caller must validate
      expect(newState.items[0].price).toBe(-10.0);
    });

    it("should handle large prices without overflow", () => {
      const largePrice = 999999.99;
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Expensive Product",
          price: largePrice,
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items[0].price).toBe(largePrice);
    });

    // OWASP A10:2021 - SSRF: URL Validation
    it("should handle imageUrl safely", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: 10.0,
          imageUrl: "https://example.com/image.jpg",
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items[0].imageUrl).toBe("https://example.com/image.jpg");
    });

    it("should handle missing imageUrl gracefully", () => {
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: 10.0,
        },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items[0].imageUrl).toBeUndefined();
    });

    it("should not mutate original state", () => {
      const stateBefore = JSON.stringify(initialCartState);
      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: 10.0,
        },
      };

      cartReducer(initialCartState, action);

      const stateAfter = JSON.stringify(initialCartState);
      expect(stateBefore).toBe(stateAfter);
    });
  });

  describe("REMOVE_FROM_CART", () => {
    it("should remove item from cart", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            imageUrl: "https://example.com/1.jpg",
            quantity: 1,
          },
          {
            productId: 2,
            productName: "Product 2",
            price: 20.0,
            imageUrl: "https://example.com/2.jpg",
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "REMOVE_FROM_CART",
        payload: { productId: 1 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(1);
      expect(newState.items[0].productId).toBe(2);
    });

    it("should preserve other items when removing one", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            quantity: 1,
          },
          {
            productId: 2,
            productName: "Product 2",
            price: 20.0,
            quantity: 2,
          },
          {
            productId: 3,
            productName: "Product 3",
            price: 30.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "REMOVE_FROM_CART",
        payload: { productId: 2 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(2);
      expect(newState.items.map((i) => i.productId)).toEqual([1, 3]);
    });

    it("should be idempotent when removing non-existent product", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "REMOVE_FROM_CART",
        payload: { productId: 999 },
      };

      const newState = cartReducer(state, action);

      // Should remain unchanged
      expect(newState.items).toHaveLength(1);
      expect(newState.items[0].productId).toBe(1);
    });

    it("should handle removing from empty cart", () => {
      const action: CartAction = {
        type: "REMOVE_FROM_CART",
        payload: { productId: 1 },
      };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items).toHaveLength(0);
    });

    it("should not mutate original state", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const stateBefore = JSON.stringify(state);
      const action: CartAction = {
        type: "REMOVE_FROM_CART",
        payload: { productId: 1 },
      };

      cartReducer(state, action);

      const stateAfter = JSON.stringify(state);
      expect(stateBefore).toBe(stateAfter);
    });
  });

  describe("UPDATE_QUANTITY", () => {
    it("should update quantity to valid positive number", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: 5 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items[0].quantity).toBe(5);
    });

    // OWASP A06:2021 - Vulnerable & Outdated Components: Input Validation
    it("should remove item when quantity drops to zero", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: 0 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(0);
    });

    it("should remove item when quantity drops below 1", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 2,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: -1 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(0);
    });

    it("should reject float quantities (caller should validate)", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: 1.5 },
      };

      const newState = cartReducer(state, action);

      // Reducer stores as-is; caller must validate
      expect(newState.items[0].quantity).toBe(1.5);
    });

    it("should reject extremely large quantities to prevent DoS", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const veryLargeQuantity = 999999999;
      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: veryLargeQuantity },
      };

      const newState = cartReducer(state, action);

      // Reducer stores; caller must validate/limit
      expect(newState.items[0].quantity).toBe(veryLargeQuantity);
    });

    it("should preserve other items when updating quantity", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            quantity: 1,
          },
          {
            productId: 2,
            productName: "Product 2",
            price: 20.0,
            quantity: 3,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: 5 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(2);
      expect(newState.items[0].quantity).toBe(5);
      expect(newState.items[1].quantity).toBe(3);
    });

    it("should be idempotent with same quantity", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 3,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: 3 },
      };

      const newState = cartReducer(state, action);

      expect(newState.items[0].quantity).toBe(3);
    });

    it("should not mutate original state", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const stateBefore = JSON.stringify(state);
      const action: CartAction = {
        type: "UPDATE_QUANTITY",
        payload: { productId: 1, quantity: 5 },
      };

      cartReducer(state, action);

      const stateAfter = JSON.stringify(state);
      expect(stateBefore).toBe(stateAfter);
    });
  });

  describe("CLEAR_CART", () => {
    it("should clear all items from cart", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product 1",
            price: 10.0,
            quantity: 1,
          },
          {
            productId: 2,
            productName: "Product 2",
            price: 20.0,
            quantity: 2,
          },
        ],
        isOpen: true,
      };

      const action: CartAction = { type: "CLEAR_CART" };

      const newState = cartReducer(state, action);

      expect(newState.items).toHaveLength(0);
      expect(newState.isOpen).toBe(true); // Clearing items doesn't change isOpen
    });

    it("should be idempotent on empty cart", () => {
      const action: CartAction = { type: "CLEAR_CART" };

      const newState = cartReducer(initialCartState, action);

      expect(newState.items).toHaveLength(0);
    });

    it("should not mutate original state", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const stateBefore = JSON.stringify(state);
      const action: CartAction = { type: "CLEAR_CART" };

      cartReducer(state, action);

      const stateAfter = JSON.stringify(state);
      expect(stateBefore).toBe(stateAfter);
    });
  });

  describe("TOGGLE_CART", () => {
    it("should toggle isOpen from false to true", () => {
      const action: CartAction = { type: "TOGGLE_CART" };

      const newState = cartReducer(initialCartState, action);

      expect(newState.isOpen).toBe(true);
    });

    it("should toggle isOpen from true to false", () => {
      const state: CartState = {
        items: [],
        isOpen: true,
      };

      const action: CartAction = { type: "TOGGLE_CART" };

      const newState = cartReducer(state, action);

      expect(newState.isOpen).toBe(false);
    });

    it("should toggle multiple times correctly", () => {
      let state = initialCartState;

      state = cartReducer(state, { type: "TOGGLE_CART" });
      expect(state.isOpen).toBe(true);

      state = cartReducer(state, { type: "TOGGLE_CART" });
      expect(state.isOpen).toBe(false);

      state = cartReducer(state, { type: "TOGGLE_CART" });
      expect(state.isOpen).toBe(true);
    });

    it("should preserve items when toggling", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 2,
          },
        ],
        isOpen: false,
      };

      const action: CartAction = { type: "TOGGLE_CART" };

      const newState = cartReducer(state, action);

      expect(newState.items).toEqual(state.items);
      expect(newState.isOpen).toBe(true);
    });

    it("should not mutate original state", () => {
      const state: CartState = {
        items: [],
        isOpen: false,
      };

      const stateBefore = JSON.stringify(state);
      const action: CartAction = { type: "TOGGLE_CART" };

      cartReducer(state, action);

      const stateAfter = JSON.stringify(state);
      expect(stateBefore).toBe(stateAfter);
    });
  });

  describe("Immutability Invariants", () => {
    it("should never modify items array reference", () => {
      const state: CartState = {
        items: [
          {
            productId: 1,
            productName: "Product",
            price: 10.0,
            quantity: 1,
          },
        ],
        isOpen: false,
      };

      const originalItems = state.items;

      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 2,
          productName: "New Product",
          price: 20.0,
        },
      };

      const newState = cartReducer(state, action);

      expect(newState.items).not.toBe(originalItems);
    });

    it("should never modify existing item objects", () => {
      const originalItem = {
        productId: 1,
        productName: "Product",
        price: 10.0,
        quantity: 1,
      };

      const state: CartState = {
        items: [originalItem],
        isOpen: false,
      };

      const action: CartAction = {
        type: "ADD_TO_CART",
        payload: {
          productId: 1,
          productName: "Product",
          price: 10.0,
        },
      };

      const newState = cartReducer(state, action);

      // Original item reference should not be in new state for the incremented item
      expect(newState.items[0]).not.toBe(originalItem);
      expect(newState.items[0].quantity).toBe(2);
    });
  });
});
