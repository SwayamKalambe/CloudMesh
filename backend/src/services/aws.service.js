
import {
    STSClient,
    GetCallerIdentityCommand
} from "@aws-sdk/client-sts";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

const stsClient = new STSClient(getAwsClientConfig());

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
