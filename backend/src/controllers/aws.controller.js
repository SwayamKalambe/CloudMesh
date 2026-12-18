
import { verifyAwsConnection } from "../services/aws.service.js";

const verifyConnection = async (req, res) => {
    try {
        const account = await verifyAwsConnection();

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

export {
    verifyConnection
};
