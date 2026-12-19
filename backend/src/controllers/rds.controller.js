import { getRDSInstances } from "../services/rds.service.js";

const getInstances = async (req, res) => {
    try {
        const instances = await getRDSInstances(req.awsClientConfig);

        return res.status(200).json({
            success: true,
            message: "RDS instances fetched successfully",
            data: {
                total: instances.length,
                instances
            }
        });
    } catch (error) {
        console.error("RDS fetch failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch RDS instances"
        });
    }
};

export { getInstances };
