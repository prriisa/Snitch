import mongoose from "mongoose"
import RegisterModel from "../model/auth.model.js"
import SavedAddressModel from "../model/savedAddress.model.js"

const addressFields = ["fullName", "phone", "address", "city", "state", "pincode"]
const addressFieldLimits = {
    fullName: 100,
    phone: 20,
    address: 200,
    city: 80,
    state: 80,
    pincode: 12
}

const validateSavedAddress = (input = {}) => {
    const address = {}
    for (const field of addressFields) {
        if (typeof input[field] !== "string" || !input[field].trim() || input[field].trim().length > addressFieldLimits[field]) {
            return { error: `Enter a valid ${field}.` }
        }
        address[field] = input[field].trim()
    }

    const label = typeof input.label === "string" && input.label.trim() ? input.label.trim() : "Home"
    if (label.length > 30) return { error: "Address label must be 30 characters or fewer." }

    return {
        address: {
            ...address,
            label,
            isDefault: input.isDefault === true
        }
    }
}

const findSavedAddressBook = async (userId, createIfMissing = false) => {
    const user = await RegisterModel.exists({ _id: userId })
    if (!user) return { user: null, addressBook: null }

    let addressBook = await SavedAddressModel.findOne({ userId })
    if (!addressBook && createIfMissing) {
        try {
            addressBook = await SavedAddressModel.create({ userId, addresses: [] })
        } catch (error) {
            if (error.code !== 11000) throw error
            addressBook = await SavedAddressModel.findOne({ userId })
            if (!addressBook) throw error
        }
    }

    return { user, addressBook }
}

export const fetchSavedAddressesController = async (req, res) => {
    try {
        const { user, addressBook } = await findSavedAddressBook(req.user.id)
        if (!user) return res.status(404).json({ message: "User not found." })

        return res.status(200).json({
            message: "Saved addresses fetched successfully.",
            data: { addresses: addressBook?.addresses || [] }
        })
    } catch (error) {
        console.error("Could not fetch saved addresses:", error)
        return res.status(500).json({ message: "Could not load saved addresses." })
    }
}

export const createSavedAddressController = async (req, res) => {
    const { address, error } = validateSavedAddress(req.body)
    if (error) return res.status(400).json({ message: error })

    try {
        const { user, addressBook } = await findSavedAddressBook(req.user.id, true)
        if (!user) return res.status(404).json({ message: "User not found." })

        address.isDefault = address.isDefault || addressBook.addresses.length === 0
        if (address.isDefault) addressBook.addresses.forEach((savedAddress) => { savedAddress.isDefault = false })
        addressBook.addresses.push(address)
        await addressBook.save()

        return res.status(201).json({
            message: "Address saved successfully.",
            data: { addresses: addressBook.addresses }
        })
    } catch (saveError) {
        console.error("Could not save address:", saveError)
        return res.status(500).json({ message: "Could not save this address." })
    }
}

export const updateSavedAddressController = async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
        return res.status(400).json({ message: "Invalid address id." })
    }

    const { address, error } = validateSavedAddress(req.body)
    if (error) return res.status(400).json({ message: error })

    try {
        const { user, addressBook } = await findSavedAddressBook(req.user.id)
        if (!user) return res.status(404).json({ message: "User not found." })

        const savedAddress = addressBook?.addresses.id(req.params.addressId)
        if (!savedAddress) return res.status(404).json({ message: "Address not found." })

        const wasDefault = savedAddress.isDefault
        if (address.isDefault) addressBook.addresses.forEach((item) => { item.isDefault = false })
        Object.assign(savedAddress, address)
        if (wasDefault && !address.isDefault && addressBook.addresses.length > 1) {
            addressBook.addresses.find((item) => !item._id.equals(savedAddress._id)).isDefault = true
        }
        await addressBook.save()

        return res.status(200).json({
            message: "Address updated successfully.",
            data: { addresses: addressBook.addresses }
        })
    } catch (saveError) {
        console.error("Could not update saved address:", saveError)
        return res.status(500).json({ message: "Could not update this address." })
    }
}

export const deleteSavedAddressController = async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
        return res.status(400).json({ message: "Invalid address id." })
    }

    try {
        const { user, addressBook } = await findSavedAddressBook(req.user.id)
        if (!user) return res.status(404).json({ message: "User not found." })

        const address = addressBook?.addresses.id(req.params.addressId)
        if (!address) return res.status(404).json({ message: "Address not found." })
        const wasDefault = address.isDefault
        addressBook.addresses.pull(req.params.addressId)
        if (wasDefault && addressBook.addresses.length) addressBook.addresses[0].isDefault = true
        await addressBook.save()

        return res.status(200).json({
            message: "Address deleted successfully.",
            data: { addresses: addressBook.addresses }
        })
    } catch (error) {
        console.error("Could not delete saved address:", error)
        return res.status(500).json({ message: "Could not delete this address." })
    }
}

export const setDefaultSavedAddressController = async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
        return res.status(400).json({ message: "Invalid address id." })
    }

    try {
        const { user, addressBook } = await findSavedAddressBook(req.user.id)
        if (!user) return res.status(404).json({ message: "User not found." })

        const address = addressBook?.addresses.id(req.params.addressId)
        if (!address) return res.status(404).json({ message: "Address not found." })
        addressBook.addresses.forEach((item) => { item.isDefault = item._id.equals(address._id) })
        await addressBook.save()

        return res.status(200).json({
            message: "Default address updated successfully.",
            data: { addresses: addressBook.addresses }
        })
    } catch (error) {
        console.error("Could not set the default address:", error)
        return res.status(500).json({ message: "Could not update the default address." })
    }
}
