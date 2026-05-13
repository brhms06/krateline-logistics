'use client';

import { AlertTriangle, X, Loader2 } from 'lucide-react';

export default function ConfirmModal({
    isOpen,
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    details = null,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    onConfirm,
    onCancel,
    isLoading = false,
    type = 'danger'
}) {
    if (!isOpen) return null;

    return (
        <div className="confirm-modal-overlay" onClick={onCancel}>
            <div className="confirm-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="confirm-modal-header">
                    <div className={`confirm-icon-wrapper ${type}`}>
                        <AlertTriangle size={24} />
                    </div>
                    <div className="confirm-title-area">
                        <h3>{title}</h3>
                        {details && <span className="confirm-details">{details}</span>}
                    </div>
                    <button className="confirm-close-btn" onClick={onCancel} disabled={isLoading}>
                        <X size={20} />
                    </button>
                </div>

                <div className="confirm-modal-body">
                    <p>{message}</p>
                </div>

                <div className="confirm-modal-footer">
                    <button 
                        className="confirm-btn cancel" 
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        {cancelText}
                    </button>
                    <button 
                        className={`confirm-btn ${type}`} 
                        onClick={onConfirm}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                Processing...
                            </>
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>

            <style jsx>{`
                .confirm-modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.85);
                    backdrop-filter: blur(8px);
                    -webkit-backdrop-filter: blur(8px);
                    z-index: 3000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    animation: fadeIn 0.2s ease;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                .confirm-modal-content {
                    background: linear-gradient(135deg, rgba(15, 15, 18, 0.98), rgba(10, 10, 11, 0.98));
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    width: 100%;
                    max-width: 420px;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                    animation: slideUp 0.3s ease;
                }
                
                @keyframes slideUp {
                    from { 
                        opacity: 0;
                        transform: translateY(20px) scale(0.95);
                    }
                    to { 
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
                
                .confirm-modal-header {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    padding: 24px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                }
                
                .confirm-icon-wrapper {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }
                
                .confirm-icon-wrapper.danger {
                    background: rgba(239, 68, 68, 0.15);
                    color: #ef4444;
                }
                
                .confirm-icon-wrapper.warning {
                    background: rgba(245, 158, 11, 0.15);
                    color: #f59e0b;
                }
                
                .confirm-icon-wrapper.info {
                    background: rgba(59, 130, 246, 0.15);
                    color: #3b82f6;
                }
                
                .confirm-title-area {
                    flex: 1;
                }
                
                .confirm-title-area h3 {
                    margin: 0;
                    font-size: 1.15rem;
                    font-weight: 700;
                    color: #fff;
                }
                
                .confirm-details {
                    display: block;
                    font-family: 'monospace';
                    font-size: 0.85rem;
                    color: var(--accent);
                    margin-top: 4px;
                    font-weight: 600;
                }
                
                .confirm-close-btn {
                    background: rgba(255, 255, 255, 0.05);
                    border: none;
                    color: var(--text-muted);
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                
                .confirm-close-btn:hover:not(:disabled) {
                    background: rgba(255, 255, 255, 0.1);
                    color: #fff;
                }
                
                .confirm-close-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                
                .confirm-modal-body {
                    padding: 24px;
                }
                
                .confirm-modal-body p {
                    margin: 0;
                    color: rgba(255, 255, 255, 0.8);
                    font-size: 0.95rem;
                    line-height: 1.6;
                }
                
                .confirm-modal-footer {
                    display: flex;
                    gap: 12px;
                    padding: 20px 24px;
                    border-top: 1px solid rgba(255, 255, 255, 0.05);
                    background: rgba(0, 0, 0, 0.2);
                    border-radius: 0 0 20px 20px;
                }
                
                .confirm-btn {
                    flex: 1;
                    height: 48px;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.9rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: none;
                }
                
                .confirm-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                
                .confirm-btn.cancel {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    color: #fff;
                }
                
                .confirm-btn.cancel:hover:not(:disabled) {
                    background: rgba(255, 255, 255, 0.1);
                }
                
                .confirm-btn.danger {
                    background: #ef4444;
                    color: #fff;
                }
                
                .confirm-btn.danger:hover:not(:disabled) {
                    background: #dc2626;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
                }
                
                .confirm-btn.warning {
                    background: #f59e0b;
                    color: #000;
                }
                
                .confirm-btn.warning:hover:not(:disabled) {
                    background: #d97706;
                }
                
                .confirm-btn.info {
                    background: #3b82f6;
                    color: #fff;
                }
                
                .confirm-btn.info:hover:not(:disabled) {
                    background: #2563eb;
                }
                
                .spin {
                    animation: spin 1s linear infinite;
                }
                
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                
                @media (max-width: 480px) {
                    .confirm-modal-overlay {
                        padding: 16px;
                    }
                    
                    .confirm-modal-header {
                        padding: 20px;
                        gap: 12px;
                    }
                    
                    .confirm-icon-wrapper {
                        width: 40px;
                        height: 40px;
                    }
                    
                    .confirm-title-area h3 {
                        font-size: 1rem;
                    }
                    
                    .confirm-modal-body {
                        padding: 20px;
                    }
                    
                    .confirm-modal-footer {
                        padding: 16px 20px;
                    }
                    
                    .confirm-btn {
                        height: 44px;
                        font-size: 0.85rem;
                    }
                }
            `}</style>
        </div>
    );
}
