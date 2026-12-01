const localPartPattern = /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;
const domainLabelPattern = /^[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i;
const topLevelDomainPattern = /^(?:[A-Z]{2,}|XN--[A-Z0-9-]{2,})$/i;

export const isValidEmail = (value: string): boolean => {
    const email = value.trim();
    if (!email || email.length > 254) return false;

    const separator = email.lastIndexOf('@');
    if (separator <= 0 || separator !== email.indexOf('@')) return false;

    const localPart = email.slice(0, separator);
    const domain = email.slice(separator + 1);
    if (localPart.length > 64 || !localPartPattern.test(localPart)) return false;

    const labels = domain.split('.');
    if (labels.length < 2 || labels.some((label) => label.length > 63 || !domainLabelPattern.test(label))) {
        return false;
    }

    return topLevelDomainPattern.test(labels[labels.length - 1]);
};