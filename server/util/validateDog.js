function validateDog({ name, breed, birthDate, gender, bio }){

    const errors = [];

    const allowedGenders = ['', 'Male', 'Female'];

    if (typeof name !== 'string' || !name.trim()) {
        errors.push('Name is required');
    }

    if (breed != null && typeof breed !== 'string') {
        errors.push('Invalid breed');
    }

    if (birthDate != null && birthDate !== '' && (typeof birthDate !== 'string' || Number.isNaN(Date.parse(birthDate)))) {
        errors.push('Invalid birth date');

    } else if (typeof birthDate === 'string' && Date.parse(birthDate) > Date.now()) {
        errors.push('Birth date cannot be in the future');        
    }

    if (gender != null && !allowedGenders.includes(gender)) {
        errors.push('Invalid gender');
    }

    if ( bio != null && typeof bio !== 'string') {
        errors.push('Invalid bio');
    }

    if (errors.length > 0){
        return errors;
    }
    return null;

};

export default validateDog;
