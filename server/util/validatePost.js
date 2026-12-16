function validatePost({ categoryId, title, description, location, startAt, endAt, dogIds }) {

    if (!Number.isInteger(categoryId) || categoryId <= 0){
        return 'Invalid category Id';
    }

    if (typeof title !=='string' || !title.trim()) {
        return 'Title is required';
    }

    if (typeof description !=='string' || !description.trim()) {
        return 'Description is required';
    }

    if (typeof location !== 'string' || !location.trim()) {
        return 'Location is required';
    }

    if (startAt != null && (typeof startAt !== 'string' || Number.isNaN(Date.parse(startAt)))) {
        return 'Invalid start date';
    }

    if (endAt != null && (typeof endAt !== 'string' || Number.isNaN(Date.parse(endAt)))) {
        return 'Invalid end date';
    }

    if (endAt != null && startAt == null) {
        return 'End date requires a start date';
    }

    if (startAt != null && endAt != null && Date.parse(endAt) < Date.parse(startAt)) {
        return 'End date cannot be before start date';
    }

    if (!Array.isArray(dogIds) || dogIds.length === 0) {
        return 'At least one dog is required';
    }

    if (!dogIds.every(dogId => Number.isInteger(dogId) && dogId > 0)) {
        return 'Invalid dog Id';
    }

    if (new Set(dogIds).size !== dogIds.length) {
        return 'Duplicate dog Ids';
    }


    return null;
}

export default validatePost;