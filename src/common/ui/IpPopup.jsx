import React, { useState, useEffect } from 'react';
import CyberDialog from './CyberDialog';

const IpPopup = () => {
    const [open, setOpen] = useState(false);
    const [ipAddress, setIpAddress] = useState('');

    useEffect(() => {
        const checkIp = async () => {
            // Check if we already showed the popup in this session
            const hasShown = sessionStorage.getItem('ipPopupShown');
            if (hasShown) return;

            try {
                const response = await fetch('https://api.ipify.org?format=json');
                if (response.ok) {
                    const data = await response.json();
                    setIpAddress(data.ip);
                    setOpen(true);
                    sessionStorage.setItem('ipPopupShown', 'true');
                }
            } catch (error) {
                console.error('Error fetching IP:', error);
            }
        };

        checkIp();
    }, []);

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <CyberDialog
            open={open}
            onClose={handleClose}
            title="CONEXIÓN IDENTIFICADA"
            message={`Tu dirección IP actual es: ${ipAddress}`}
            type="info"
        />
    );
};

export default IpPopup;
