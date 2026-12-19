
import { getEC2Instances } from "../services/ec2.service.js";

const getInstances = async (req, res) => {
    try {
        const instances = await getEC2Instances(req.awsClientConfig);

        return res.status(200).json({
            success: true,
            message: "EC2 instances fetched successfully",
            data: {
                total: instances.length,
                instances
            }
        });

    } catch (error) {
        console.error("EC2 fetch failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch EC2 instances"
        });
    }
};

export {
    getInstances
};
