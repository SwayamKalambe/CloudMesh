import {
    getEC2Metrics,
    getS3BucketMetrics
} from "../services/cloudWatch.service.js";

const getInstanceMetrics = async (req, res) => {
    const { instanceId } = req.params;

    if (!instanceId || !/^i-[a-f0-9]+$/i.test(instanceId)) {
        return res.status(400).json({
            success: false,
            message: "A valid EC2 instance ID is required"
        });
    }

    const periodSeconds = Number(req.query.period || 300);
    if (periodSeconds !== 300) {
        return res.status(400).json({
            success: false,
            message: "Metric period is fixed at 300 seconds for basic monitoring"
        });
    }

    try {
        const metrics = await getEC2Metrics(instanceId, periodSeconds, req.awsClientConfig);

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

const getBucketMetrics = async (req, res) => {
    const { bucketName } = req.params;

    if (!bucketName || bucketName.length < 3 || bucketName.length > 63) {
        return res.status(400).json({
            success: false,
            message: "A valid S3 bucket name is required"
        });
    }

    try {
        const metrics = await getS3BucketMetrics(bucketName, req.awsClientConfig);
        return res.status(200).json({
            success: true,
            message: "S3 CloudWatch metrics fetched successfully",
            data: metrics
        });
    } catch (error) {
        console.error("S3 CloudWatch metrics fetch failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch S3 CloudWatch metrics"
        });
    }
};

export { getBucketMetrics, getInstanceMetrics };
