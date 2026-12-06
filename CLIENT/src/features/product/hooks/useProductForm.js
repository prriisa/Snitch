import { createProduct, deleteProduct, fetchAllProducts, updateProduct } from "../api/productApi"

export const useProductForm = () => ({
  loadProducts: fetchAllProducts,
  createProduct,
  updateProduct,
  deleteProduct
})
