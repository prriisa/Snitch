import { Router } from "express"
import {
    createSavedAddressController,
    deleteSavedAddressController,
    fetchSavedAddressesController,
    setDefaultSavedAddressController,
    updateSavedAddressController
} from "../controller/savedAddress.controller.js"
import authenticate from "../middleware/auth.middleware.js"

const savedAddressRouter = Router()

savedAddressRouter.use(authenticate)

savedAddressRouter.get("/", fetchSavedAddressesController)
savedAddressRouter.post("/", createSavedAddressController)
savedAddressRouter.patch("/:addressId", updateSavedAddressController)
savedAddressRouter.patch("/:addressId/default", setDefaultSavedAddressController)
savedAddressRouter.delete("/:addressId", deleteSavedAddressController)

export default savedAddressRouter
