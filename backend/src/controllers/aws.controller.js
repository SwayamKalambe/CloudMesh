
import { verifyAwsConnection } from "../services/aws.service.js";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

const verifyConnection = async (req, res) => {
    try {
        const account = await verifyAwsConnection(req.awsClientConfig);

        return res.status(200).json({
            success: true,
            message: "AWS connection successful",
            data: account
        });

    } catch (error) {
        console.error("AWS connection failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "AWS connection failed"
        });
    }
};

const verifySourceConnection = async (req, res) => {
    try {
        const account = await verifyAwsConnection(getAwsClientConfig());
        return res.status(200).json({
            success: true,
            message: "CloudMesh AWS identity verified",
            data: account
        });
    } catch (error) {
        console.error("CloudMesh AWS identity verification failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "AWS credentials are not available to the backend"
        });
    }
};

export {
    verifyConnection,
    verifySourceConnection
};
