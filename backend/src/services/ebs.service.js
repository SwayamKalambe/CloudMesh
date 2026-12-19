import {
    DescribeVolumesCommand,
    EC2Client
} from "@aws-sdk/client-ec2";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

const getEBSVolumes = async (clientConfig = getAwsClientConfig()) => {
    const ec2Client = new EC2Client(clientConfig);
    const volumes = [];
    let nextToken;

    do {
        const response = await ec2Client.send(
            new DescribeVolumesCommand({ NextToken: nextToken })
        );

        for (const volume of response.Volumes || []) {
            volumes.push({
                volumeId: volume.VolumeId,
                sizeGiB: volume.Size,
                volumeType: volume.VolumeType,
                state: volume.State,
                availabilityZone: volume.AvailabilityZone,
                encrypted: volume.Encrypted,
                createdAt: volume.CreateTime,
                attachments: (volume.Attachments || []).map((attachment) => ({
                    instanceId: attachment.InstanceId,
                    device: attachment.Device,
                    state: attachment.State,
                    attachedAt: attachment.AttachTime
                }))
            });
        }

        nextToken = response.NextToken;
    } while (nextToken);

    return volumes;
};

export { getEBSVolumes };
