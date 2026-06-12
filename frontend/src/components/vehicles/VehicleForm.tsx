import {
  FUEL_TRANSMISSION_OPTIONS,
  VEHICLE_MAKES,
  VEHICLE_YEARS,
} from '../../data/vehicleCatalog'
import type { Vehicle } from '../../data/vehicles'
import { emptyVehicle, isVehicleComplete } from '../../data/vehicles'
import { LicensePlateVerifyMessage } from './LicensePlateVerifyMessage'
import type { PlateVerifyStatus } from '../../hooks/useLicensePlateVerify'

type Props = {
  value: Omit<Vehicle, 'id'>
  onChange: (v: Omit<Vehicle, 'id'>) => void
  compact?: boolean
  plateStatus?: PlateVerifyStatus
  transferRequested?: boolean
  onRequestTransfer?: () => void
}

const inputClass =
  'w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15'

const selectClass = inputClass

export function VehicleForm({
  value,
  onChange,
  compact,
  plateStatus = 'idle',
  transferRequested = false,
  onRequestTransfer,
}: Props) {
  const set = (key: keyof Omit<Vehicle, 'id'>, val: string) =>
    onChange({ ...value, [key]: val })

  const makes = Object.keys(VEHICLE_MAKES)
  const models = value.brand ? (VEHICLE_MAKES[value.brand] ?? []) : []

  const onMakeChange = (brand: string) => {
    const nextModels = brand ? (VEHICLE_MAKES[brand] ?? []) : []
    onChange({
      ...value,
      brand,
      model: nextModels.includes(value.model) ? value.model : '',
    })
  }

  return (
    <div className={`grid gap-3 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2'}`}>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">
          VIN <span className="text-error">*</span>
        </label>
        <input
          className={inputClass}
          placeholder="e.g. JTDKB20U123456789"
          value={value.vin}
          onChange={(e) => set('vin', e.target.value)}
        />
      </div>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">
          License plate <span className="text-error">*</span>
        </label>
        <input
          className={inputClass}
          placeholder="e.g. WP ABC-1234"
          value={value.registration}
          onChange={(e) => set('registration', e.target.value)}
          aria-describedby={plateStatus !== 'idle' ? 'plate-verify-msg' : undefined}
        />
        {onRequestTransfer && (
          <div id="plate-verify-msg">
            <LicensePlateVerifyMessage
              status={plateStatus}
              transferRequested={transferRequested}
              onRequestTransfer={onRequestTransfer}
            />
          </div>
        )}
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">
          Make <span className="text-error">*</span>
        </label>
        <select
          className={selectClass}
          value={value.brand}
          onChange={(e) => onMakeChange(e.target.value)}
        >
          <option value="">Select make</option>
          {makes.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">
          Model <span className="text-error">*</span>
        </label>
        <select
          className={selectClass}
          value={value.model}
          disabled={!value.brand}
          onChange={(e) => set('model', e.target.value)}
        >
          <option value="">Select model</option>
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">
          Year <span className="text-error">*</span>
        </label>
        <select
          className={selectClass}
          value={value.year}
          onChange={(e) => set('year', e.target.value)}
        >
          <option value="">Select year</option>
          {VEHICLE_YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">
          Fuel / transmission <span className="text-error">*</span>
        </label>
        <select
          className={selectClass}
          value={value.fuelTransmission}
          onChange={(e) => set('fuelTransmission', e.target.value)}
        >
          <option value="">Select</option>
          {FUEL_TRANSMISSION_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-brand-gray-600">Color (optional)</label>
        <input
          className={inputClass}
          placeholder="Silver"
          value={value.color ?? ''}
          onChange={(e) => set('color', e.target.value)}
        />
      </div>
    </div>
  )
}

export function isVehicleValid(v: Omit<Vehicle, 'id'>): boolean {
  return isVehicleComplete(v)
}

export { emptyVehicle }
