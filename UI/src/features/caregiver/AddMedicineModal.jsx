import { useState } from 'react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { makeId } from '../../utils/helpers.js';

// Cheat: Lets a caregiver add a new medicine reminder ONLY after confirming it matches a verified prescription.
export default function AddMedicineModal({ isOpen, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [slot, setSlot] = useState('Morning');
  const [time, setTime] = useState('08:00 AM');
  const [instruction, setInstruction] = useState('After food');
  const [stockCount, setStockCount] = useState('20');
  const [confirmedRx, setConfirmedRx] = useState(false);

  // Cheat: Validates fields and confirmation checkbox before saving a new medicine schedule.
  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !dosage.trim() || !confirmedRx) return;
    const saved = await onAdd({
      id: makeId('med'),
      name: name.trim(),
      dosage: dosage.trim(),
      slot,
      time: time.trim() || '08:00 AM',
      instruction: instruction.trim() || 'As directed',
      status: 'pending',
      stockCount: Number(stockCount) || 15,
      dosesPerDay: 1,
      verifiedFromDoc: 'Confirmed Prescription',
    });
    if (!saved) return;
    setName('');
    setDosage('');
    setConfirmedRx(false);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Confirmed Medicine">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Medicine Name *
          </label>
          <input
            required
            placeholder="e.g. Amlodipine"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Dosage *
            </label>
            <input
              required
              placeholder="e.g. 5 mg"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Current Stock (pills)
            </label>
            <input
              type="number"
              min="1"
              value={stockCount}
              onChange={(e) => setStockCount(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Slot</label>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Night">Night</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Time</label>
            <input
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="08:00 AM"
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Instruction
          </label>
          <input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="After breakfast"
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmedRx}
            onChange={(e) => setConfirmedRx(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#2E328A]"
          />
          <span className="text-xs sm:text-sm text-amber-950 font-medium">
            I confirm this medicine name, dosage, and timing match a verified prescription.
          </span>
        </label>

        <Button type="submit" size="lg" disabled={!confirmedRx} className="w-full">
          Activate Reminder
        </Button>
      </form>
    </Modal>
  );
}
