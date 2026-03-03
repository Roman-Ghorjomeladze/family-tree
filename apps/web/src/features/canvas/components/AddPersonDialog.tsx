import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './AddPersonDialog.module.css';

interface AddPersonDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    firstName: string;
    lastName?: string;
    gender?: string;
    birthDate?: string;
    isLiving?: boolean;
  }) => void;
}

export function AddPersonDialog({ open, onClose, onSubmit }: AddPersonDialogProps) {
  const { t } = useTranslation('trees');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [isLiving, setIsLiving] = useState(true);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return;
    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim() || undefined,
      gender: gender || undefined,
      birthDate: birthDate || undefined,
      isLiving,
    });
    setFirstName('');
    setLastName('');
    setGender('');
    setBirthDate('');
    setIsLiving(true);
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>{t('addPerson', 'Add Person')}</h3>
        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label>{t('firstName', 'First Name')} *</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div className={styles.field}>
            <label>{t('lastName', 'Last Name')}</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label>{t('gender', 'Gender')}</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">{t('selectGender', 'Select...')}</option>
                <option value="male">{t('male', 'Male')}</option>
                <option value="female">{t('female', 'Female')}</option>
                <option value="other">{t('other', 'Other')}</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>{t('birthDate', 'Birth Date')}</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.field}>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={isLiving}
                onChange={(e) => setIsLiving(e.target.checked)}
              />
              {t('isLiving', 'Living')}
            </label>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              {t('cancel', 'Cancel')}
            </button>
            <button type="submit" className={styles.submitBtn}>
              {t('add', 'Add')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
