
import {
    STSClient,
    GetCallerIdentityCommand
} from "@aws-sdk/client-sts";

const stsClient = new STSClient({
    region: process.env.AWS_REGION || "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const verifyAwsConnection = async () => {
    const response = await stsClient.send(
        new GetCallerIdentityCommand({})
    );

    return {
        accountId: response.Account,
        arn: response.Arn,
        userId: response.UserId
    };
};

export { verifyAwsConnection };
