export const BRONZE_MEDAL_NUMBER = 1;
export const SILVER_MEDAL_NUMBER = 2;
export const GOLD_MEDAL_NUMBER = 3;
export function getMedalNumber(type) {
    switch (type) {
        case 'bronze':
            return BRONZE_MEDAL_NUMBER;
        case 'silver':
            return SILVER_MEDAL_NUMBER;
        case 'gold':
            return GOLD_MEDAL_NUMBER;
        default:
            return 0;
    }
}
export function getMedalType(number) {
    switch (number) {
        case BRONZE_MEDAL_NUMBER:
            return 'bronze';
        case SILVER_MEDAL_NUMBER:
            return 'silver';
        case GOLD_MEDAL_NUMBER:
            return 'gold';
        default:
            return 'none';
    }
}
//# sourceMappingURL=medal.js.map