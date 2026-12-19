import mongoose from "mongoose";

const cloudAccountSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        provider: {
            type: String,
            enum: ["aws", "gcp", "azure"],
            required: true
        },

        accountName: {
            type: String,
            required: true,
            trim: true
        },

        accountId: {
            type: String,
            required: true,
            trim: true
        },

        region: {
            type: String,
            trim: true
        },

        roleArn: {
            type: String,
            trim: true
        },

        externalId: {
            type: String,
            select: false
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const CloudAccount = mongoose.model(
    "CloudAccount",
    cloudAccountSchema
);

export default CloudAccount;
