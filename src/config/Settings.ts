import { settingsRepository } from '../repositories/settings.repository';

const defaults = {
  'schedule.channelId': '',
  'schedule.messageId': '',
  'schedule.enabled': true,
  'schedule.interval': 60_000,
  'bot.maintenance': false,
  'calendar.url': ''
};

type SettingsMap = typeof defaults;
type SettingsKey = keyof SettingsMap;

export class Settings {
  private static values: SettingsMap = { ...defaults };

  static get schedule() {
    return {
      channelId: this.get('schedule.channelId'),
      messageId: this.get('schedule.messageId'),
      enabled: this.get('schedule.enabled'),
      interval: this.get('schedule.interval')
    };
  }

  static get bot() {
    return {
      maintenance: this.get('bot.maintenance')
    };
  }

  static get calendar() {
    return {
      url: this.get('calendar.url')
    };
  }

  static get<K extends SettingsKey>(key: K): SettingsMap[K] {
    return this.values[key];
  }

  static async set<K extends SettingsKey>(
    key: K,
    value: SettingsMap[K]
  ): Promise<void> {
    await settingsRepository.set(key, JSON.stringify(value));

    this.values[key] = value;
  }

  static async load(): Promise<void> {
    const settings = await settingsRepository.getAll();

    this.values = { ...defaults };

    for (const setting of settings) {
      if (!Object.hasOwn(defaults, setting.key)) continue;

      const key = setting.key as SettingsKey;

      try {
        const value = JSON.parse(setting.value);

        if (typeof value !== typeof defaults[key]) continue;

        Object.assign(this.values, { [key]: value });
      } catch {
        // Keep default value
      }
    }
  }
}