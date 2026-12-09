import mongoose from "mongoose"

const addressSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true,
        trim: true,
        maxLength: 30
    },
    fullName: {
        type: String,
        required: true,
        trim: true,
        maxLength: 100
    },
    phone: {
        type: String,
        required: true,
        trim: true,
        maxLength: 20
    },
    address: {
        type: String,
        required: true,
        trim: true,
        maxLength: 200
    },
    city: {
        type: String,
        required: true,
        trim: true,
        maxLength: 80
    },
    state: {
        type: String,
        required: true,
        trim: true,
        maxLength: 80
    },
    pincode: {
        type: String,
        required: true,
        trim: true,
        maxLength: 12
    },
    isDefault: {
        type: Boolean,
        default: false
    }
})

const savedAddressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "registeredUsers",
        required: true,
        unique: true
    },
    addresses: {
        type: [addressSchema],
        default: []
    }
}, { timestamps: true })

const SavedAddressModel = mongoose.model("savedAddresses", savedAddressSchema)

export default SavedAddressModel
