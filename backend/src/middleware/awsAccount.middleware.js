import CloudAccount from "../models/cloudAccount.model.js";
import { getAwsClientConfig } from "../config/awsClientConfig.js";
import { assumeAwsRole } from "../services/awsRole.service.js";

const credentialCache = new Map();

const resolveAwsAccount = async (req, res, next) => {
    const accountId = req.get("x-cloud-account-id");

    if (!accountId) {
        req.awsClientConfig = getAwsClientConfig();
        return next();
    }

    try {
        const account = await CloudAccount.findOne({
            _id: accountId,
            userId: req.user._id,
            provider: "aws",
            isActive: true
        }).select("+externalId");

        if (!account?.roleArn || !account.externalId) {
            return res.status(404).json({
                success: false,
                message: "Connected AWS account was not found"
            });
        }

        const cacheKey = `${req.user._id}:${account._id}`;
        let cached = credentialCache.get(cacheKey);
        const refreshBefore = Date.now() + 5 * 60 * 1000;

        if (!cached || new Date(cached.expiration).getTime() <= refreshBefore) {
            cached = await assumeAwsRole({
                roleArn: account.roleArn,
                externalId: account.externalId,
                region: account.region
            });
            credentialCache.set(cacheKey, cached);
        }

        req.awsAccount = account;
        req.awsClientConfig = getAwsClientConfig(account.region, cached.credentials);
        return next();
    } catch (error) {
        console.error("AWS account role could not be assumed:", error.message);
        return res.status(502).json({
            success: false,
            message: "Could not access the connected AWS account. Check its role trust and permissions."
        });
    }
};

export default resolveAwsAccount;
