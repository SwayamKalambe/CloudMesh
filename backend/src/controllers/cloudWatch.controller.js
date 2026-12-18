import { getEC2Metrics } from "../services/cloudWatch.service.js";

const getInstanceMetrics = async (req, res) => {
    const { instanceId } = req.params;

    if (!instanceId || !/^i-[a-f0-9]+$/i.test(instanceId)) {
        return res.status(400).json({
            success: false,
            message: "A valid EC2 instance ID is required"
        });
    }

    try {
        const metrics = await getEC2Metrics(instanceId);

        return res.status(200).json({
            success: true,
            message: "CloudWatch metrics fetched successfully",
            data: metrics
        });
    } catch (error) {
        console.error("CloudWatch metrics fetch failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch CloudWatch metrics"
        });
    }
};

export { getInstanceMetrics };
