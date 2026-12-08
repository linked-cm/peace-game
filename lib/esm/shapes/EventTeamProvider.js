var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Auth } from '@_linked/auth/utils/auth';
import { ImageObject } from '@_linked/schema/shapes/ImageObject';
import { getNewIncrementalId } from '@_linked/schema/utils/Identifier';
import { ShapeProvider } from '@_linked/server-utils/utils/ShapeProvider';
import { uploadSingleFileFromBuffer } from '@_linked/server-utils/utils/Upload';
import sharp from 'sharp';
import { cached } from '../utils/cached.js';
import { EventTeam } from './EventTeam.js';
import { Team } from './Team.js';
import { Action } from './Action.js';
import { internal } from '@_linked/server-utils/utils/callable';
import { isAdminAccount } from '../utils/teamAccess.js';
export class EventTeamProvider extends ShapeProvider {
    constructor() {
        super(...arguments);
        this.shape = EventTeam;
    }
    /**
     * Get EventTeam by ID or identifier
     *
     * @param teamId ID or identifier of the event team
     * @returns EventTeam or undefined if not found
     */
    async getEventTeamById(teamId) {
        // try to find by identifier first
        let existingTeam = await EventTeam.select((t) => {
            return [
                t.identifier,
                t.name,
                t.alternateName,
                t.description,
                t.startDate,
                t.endDate,
                t.actions.select((a) => {
                    return [a.name, a.identifier];
                }),
                t.image.select((img) => {
                    return [img.contentUrl];
                }),
            ];
        })
            .where((t) => {
            return t.identifier.equals(teamId.toString()).or(t.equals({
                id: teamId.toString(),
            }));
        })
            .one();
        if (!existingTeam) {
            console.log('Team not found');
            return;
        }
        return existingTeam;
    }
    async getEventGameboard(teamId) {
        const eventTeam = await EventTeam.select((t) => {
            return [
                t.showPeacegameLogo,
                t.eventLogo.select((img) => {
                    return [img.contentUrl];
                }),
            ];
        })
            .where((t) => {
            return t.equals({
                id: teamId,
            });
        })
            .one();
        if (!eventTeam) {
            return {
                showPeacegameLogo: false,
                eventLogo: null,
            };
        }
        return {
            showPeacegameLogo: eventTeam.showPeacegameLogo,
            eventLogo: eventTeam.eventLogo,
        };
    }
    async createEventTeam(name, subtitle, description, closingMessage, startDate, endDate, image, showPeacegameLogo, eventLogo, customIdentifier, actionIdentifiers) {
        const auth = this.request.linkedAuth;
        if (!auth || !auth.userAccount) {
            console.warn('Must be logged in to create a event team');
            return Auth.enforceSignedIn();
        }
        const user = auth.user;
        if (!(await isAdminAccount(auth.userAccount))) {
            return {
                error: 'Only admins can create event teams',
            };
        }
        // process team image
        let imageObj = null;
        if (image && image.dataUrl) {
            try {
                imageObj = await this.processImage(image, name, 'team');
            }
            catch (err) {
                console.error('Error uploading image for event team:', err);
                return {
                    error: 'Error uploading image for event team',
                };
            }
        }
        // process event logo image
        let eventLogoObj = null;
        if (eventLogo && eventLogo.dataUrl) {
            try {
                eventLogoObj = await this.processImage(eventLogo, name, 'eventlogo');
            }
            catch (err) {
                console.error('Error uploading event logo image:', err);
                return {
                    error: 'Error uploading event logo image',
                };
            }
        }
        // create a new team
        let newId;
        if (customIdentifier && customIdentifier.trim()) {
            // get existing team with same identifier
            const existingTeam = await EventTeam.select((t) => {
                return [t.identifier];
            })
                .where((t) => {
                return t.identifier.equals(customIdentifier.trim());
            })
                .one();
            // check if custom identifier already exists
            if (existingTeam) {
                return {
                    error: `Team with identifier "${customIdentifier.trim()}" already exists`,
                };
            }
            newId = customIdentifier.trim();
        }
        else {
            newId = (await getNewIncrementalId(Team)).toString();
        }
        // prepare actions to add if provided
        let actionsToAdd = [];
        if (actionIdentifiers && actionIdentifiers.trim()) {
            const identifiers = actionIdentifiers
                .split(',')
                .map((id) => id.trim())
                .filter((id) => id.length > 0);
            // validate actions exist and collect them
            for (const identifier of identifiers) {
                const actionId = process.env.DATA_ROOT + '/' + identifier;
                // check if action exists using LINCD query
                const action = await Action.select((a) => [a.id])
                    .where((a) => {
                    return a.equals({
                        id: actionId,
                    });
                })
                    .one();
                if (action) {
                    actionsToAdd.push({ id: actionId });
                }
                else {
                    console.warn(`Action with identifier "${identifier}" not found at ${actionId}`);
                }
            }
        }
        const eventTeam = await EventTeam.create({
            __id: process.env.DATA_ROOT + '/event-teams/' + newId,
            identifier: newId,
            teamLeader: user,
            members: {
                add: user,
            },
            name: name,
            alternateName: subtitle,
            description: description,
            startDate: new Date(startDate + 'T00:00:00Z'),
            endDate: new Date(endDate + 'T00:00:00Z'),
            showPeacegameLogo: showPeacegameLogo || false,
            image: imageObj ? imageObj : undefined,
            eventLogo: eventLogoObj ? eventLogoObj : undefined,
            actions: actionsToAdd.length > 0
                ? {
                    add: actionsToAdd,
                }
                : undefined,
        });
        // check event if not created properly
        if (!eventTeam) {
            return {
                error: 'Error creating event team',
            };
        }
        return { user, team: eventTeam };
    }
    /**
     * Upload image currently for event team
     *
     * @param imageData
     * @param teamName
     * @param imageType
     * @returns
     */
    async processImage(imageData, teamName, imageType) {
        // decode the base64 image data
        const base64Data = imageData.dataUrl.replace(/^data:image\/\w+;base64,/, '');
        const imageBuffer = Buffer.from(base64Data, 'base64');
        // get the image metadata to check the dimensions
        const metadata = await sharp(imageBuffer).metadata();
        // compress the image if the width is greater than 1200px resize to 1200px
        let compressedImageBuffer;
        if (metadata.width > 1200) {
            compressedImageBuffer = await sharp(imageBuffer)
                .resize({ width: 1200 }) // max width 1200px
                .toFormat('jpeg')
                .jpeg({ quality: 85 })
                .toBuffer();
        }
        else {
            compressedImageBuffer = await sharp(imageBuffer)
                .toFormat('jpeg')
                .jpeg({ quality: 85 })
                .toBuffer();
        }
        // generate a unique filename for the image with timestamp and format
        // e.g. eventlogo_Team_Name_1633024800000.jpeg
        const filename = imageType === 'eventlogo'
            ? `eventlogo_${teamName.replace(/\s+/g, '_')}_${Date.now()}.jpeg`
            : `${teamName.replace(/\s+/g, '_')}_${Date.now()}.jpeg`;
        // upload the compressed image using uploadSingleFileFromBuffer
        const publicUrl = await uploadSingleFileFromBuffer({
            buffer: compressedImageBuffer,
            fileName: filename,
            allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],
            addSuffix: 'compressed',
        });
        const image = await ImageObject.create({
            contentUrl: publicUrl,
        });
        return image;
    }
    getAllEventTeams() {
        return cached(async () => {
            const now = new Date().toISOString().split('T')[0];
            const teams = await EventTeam.select((t) => {
                return [
                    t.identifier,
                    t.name,
                    t.alternateName,
                    t.startDate,
                    t.endDate,
                    t.image.select((img) => {
                        return [img.contentUrl];
                    }),
                ];
            });
            if (teams.length === 0) {
                return [];
            }
            const activeTeams = teams.filter((t) => {
                const startDate = t.startDate ? new Date(t.startDate) : null;
                const endDate = t.endDate ? new Date(t.endDate) : null;
                return ((!startDate || startDate.toISOString().split('T')[0] <= now) &&
                    (!endDate || endDate.toISOString().split('T')[0] >= now));
            });
            return activeTeams.map((team) => {
                return {
                    id: team.identifier,
                    uri: team.id, // team.id contains the URI from the query
                    name: team.name,
                    description: team.alternateName,
                    image: team.image,
                };
            });
        }, ['getAllEventTeams'], 4 * 60 * 60 * 1000);
    }
}
__decorate([
    internal(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], EventTeamProvider.prototype, "processImage", null);
//# sourceMappingURL=EventTeamProvider.js.map