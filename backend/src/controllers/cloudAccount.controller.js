
import {
    createCloudAccount,
    getCloudAccounts,
    getCloudAccountById,
    deleteCloudAccount
} from "../services/cloudAccount.service.js";

// Create cloud account
const create = async (req, res) => {
    try {
        const { provider, accountName, accountId, region } = req.body;

        if (
            !["aws", "gcp", "azure"].includes(provider) ||
            typeof accountName !== "string" ||
            !accountName.trim() ||
            typeof accountId !== "string" ||
            !accountId.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid cloud account details"
            });
        }

        const cloudAccount = await createCloudAccount(
            req.user._id,
            {
                provider,
                accountName: accountName.trim(),
                accountId: accountId.trim(),
                region
            }
        );

        return res.status(201).json({
            success: true,
            message: "Cloud account created successfully",
            data: { cloudAccount }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create cloud account"
        });
    }
};

// Get all cloud accounts
const getAll = async (req, res) => {
    try {
        const cloudAccounts = await getCloudAccounts(req.user._id);

        return res.status(200).json({
            success: true,
            data: { cloudAccounts }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch cloud accounts"
        });
    }
};

// Get cloud account by ID
const getById = async (req, res) => {
    try {
        const cloudAccount = await getCloudAccountById(
            req.user._id,
            req.params.id
        );

        if (!cloudAccount) {
            return res.status(404).json({
                success: false,
                message: "Cloud account not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: { cloudAccount }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch cloud account"
        });
    }
};

// Delete cloud account
const remove = async (req, res) => {
    try {
        const cloudAccount = await deleteCloudAccount(
            req.user._id,
            req.params.id
        );

        if (!cloudAccount) {
            return res.status(404).json({
                success: false,
                message: "Cloud account not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cloud account deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete cloud account"
        });
    }
};

export {
    create,
    getAll,
    getById,
    remove
};
