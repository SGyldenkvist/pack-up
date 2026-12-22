export default function formatDateTime(date){
    return new Date(date).toLocaleString('en-GB', { 
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

export function formatDate(date){
    return new Date(date).toLocaleDateString('en-GB', {
        dateStyle: 'medium'
    });

};

