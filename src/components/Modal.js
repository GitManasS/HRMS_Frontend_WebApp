// Modal.js
import React from 'react';
// import './Modal.css'; // Optional: Create a CSS file for styling

const Modal = ({ isOpen, onClose, profile }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h3>User Profile</h3>
                <div>
                    <img src={profile.profilePic} alt="Profile" className="circular-image" />
                    <p><strong>Name:</strong> {profile.name}</p>
                    <p><strong>Employee ID:</strong> {profile.employeeid}</p>
                    <p><strong>Email:</strong> {profile.email}</p>
                    <p><strong>Contact Number:</strong> {profile.contactNumber}</p>
                    <p><strong>Role:</strong> {profile.role}</p>
                    <p><strong>Date of Joining:</strong> {new Date(profile.dateOfJoining).toLocaleDateString()}</p>
                    <p><strong>Job Location:</strong> {profile.jobLocation}</p>
                    <p><strong>TDS Amount:</strong> {profile.TDSAmount}</p>
                    <p><strong>Offered Salary:</strong> {profile.offeredSalary}</p>
                    <p><strong>Work Mode:</strong> {profile.workMode}</p>
                    <p><strong>Manager:</strong> {profile.manager}</p>
                </div>
                <button onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default Modal;
