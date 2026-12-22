export default function formatDateTime(date){
    return new Date(date).toLocaleString('en-GB', { 
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

