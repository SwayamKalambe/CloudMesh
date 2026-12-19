import { getVPCResources } from "../services/vpc.service.js";

const getResources = async (req, res) => {
    try {
        const resources = await getVPCResources(req.awsClientConfig);

        return res.status(200).json({
            success: true,
            message: "VPC resources fetched successfully",
            data: {
                totals: {
                    vpcs: resources.vpcs.length,
                    subnets: resources.subnets.length,
                    securityGroups: resources.securityGroups.length
                },
                ...resources
            }
        });
    } catch (error) {
        console.error("VPC resources fetch failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch VPC resources"
        });
    }
};

export { getResources };
