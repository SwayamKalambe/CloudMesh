import CloudAccount from "../models/cloudAccount.model.js";

// Register cloud account
const createCloudAccount = async (userId, accountData) => {
    const { provider, accountName, accountId, region, roleArn, externalId } = accountData;

    const cloudAccount = new CloudAccount({
        userId,
        provider,
        accountName,
        accountId,
        region,
        roleArn,
        externalId
    });

    await cloudAccount.save();

    return cloudAccount;
};

// Get all cloud accounts for a user
const getCloudAccounts = async (userId) => {
    return await CloudAccount.find({ userId })
        .sort({ createdAt: -1 });
};

// Get a specific cloud account
const getCloudAccountById = async (userId, accountId) => {
    return await CloudAccount.findOne({
        _id: accountId,
        userId
    });
};

// Delete cloud account
const deleteCloudAccount = async (userId, accountId) => {
    return await CloudAccount.findOneAndDelete({
        _id: accountId,
        userId
    });
};

export {
    createCloudAccount,
    getCloudAccounts,
    getCloudAccountById,
    deleteCloudAccount
};
