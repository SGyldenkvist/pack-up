function validatePost({ categoryId, title, description, location, startAt, endAt, dogIds }) {

    const errors = [];

    if (!Number.isInteger(categoryId) || categoryId <= 0){
        errors.push('Invalid category Id');
    }

    if (typeof title !=='string' || !title.trim()) {
        errors.push('Title is required');
    }

    if (typeof description !=='string' || !description.trim()) {
        errors.push('Description is required');
    }

    if (typeof location !== 'string' || !location.trim()) {
        errors.push('Location is required');
    }

    if (startAt != null && (typeof startAt !== 'string' || Number.isNaN(Date.parse(startAt)))) {
        errors.push('Invalid start date');
    }

    if (endAt != null && (typeof endAt !== 'string' || Number.isNaN(Date.parse(endAt)))) {
        errors.push('Invalid end date');

    } else if (endAt != null && startAt == null) {
        errors.push('End date requires a start date');

    } else if (typeof startAt === 'string' && typeof endAt === 'string' && Date.parse(endAt) < Date.parse(startAt)) {
        errors.push('End date cannot be before start date');
    }

    if (!Array.isArray(dogIds) || dogIds.length === 0) {
        errors.push('At least one dog is required');

    } else if (!dogIds.every(dogId => Number.isInteger(dogId) && dogId > 0)) {
        errors.push('Invalid dog Id');

    } else if (new Set(dogIds).size !== dogIds.length) {
        errors.push('Duplicate dog Ids');
    }


    if (errors.length > 0){
        return errors;
    }
    return null;
};

export default validatePost;