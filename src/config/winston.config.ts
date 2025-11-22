import winston from 'winston';
import 'winston-daily-rotate-file';

import { LOG_LEVEL } from '@app/common/constants/log.constant';

const getLogLevel = (): string => {
  const envLogLevel = process.env.LOG_LEVEL?.toLowerCase();

  // 유효한 로그 레벨인지 확인
  const validLogLevels = Object.values(LOG_LEVEL) as string[];
  if (envLogLevel && validLogLevels.includes(envLogLevel)) {
    return envLogLevel;
  }

  // 기본값: info
  return LOG_LEVEL.INFO;
};

const getFileLogLevel = (): string => {
  const envFileLogLevel = process.env.FILE_LOG_LEVEL?.toLowerCase();

  // 유효한 로그 레벨인지 확인
  const validLogLevels = Object.values(LOG_LEVEL) as string[];
  if (envFileLogLevel && validLogLevels.includes(envFileLogLevel)) {
    return envFileLogLevel;
  }

  // 기본값: info
  return LOG_LEVEL.INFO;
};

// 커스텀 nestlike 포맷 생성
const createNestLikeFormat = () => {
  return winston.format.printf((info) => {
    const { level, message, timestamp, context, ...meta } = info;
    const pid = process.pid;

    // timestamp가 문자열인지 확인하고 Date 객체로 변환
    const timeValue =
      typeof timestamp === 'string' ? timestamp : new Date().toISOString();
    const formattedTime = new Date(timeValue).toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    // 색상 정의
    const colors = {
      // 기본 색상
      yellow: '\x1b[33m',
      green: '\x1b[32m',
      red: '\x1b[31m',
      blue: '\x1b[34m',
      magenta: '\x1b[35m',
      cyan: '\x1b[36m',
      white: '\x1b[37m',
      gray: '\x1b[90m',
      // 밝은 색상
      brightYellow: '\x1b[93m',
      brightGreen: '\x1b[92m',
      brightRed: '\x1b[91m',
      brightBlue: '\x1b[94m',
      brightMagenta: '\x1b[95m',
      brightCyan: '\x1b[96m',
      reset: '\x1b[0m',
    };

    // [Nest] 부분 - 밝은 녹색
    const coloredNest = `${colors.green}[Nest]${colors.reset}`;

    // PID 부분 - 밝은 녹색
    const coloredPid = `${colors.green}${pid}${colors.reset}`;

    // 로그 레벨별 색상
    const levelColors: Record<string, string> = {
      error: colors.brightRed,
      warn: colors.brightYellow,
      info: colors.green,
      log: colors.green,
      debug: colors.brightCyan,
      verbose: colors.brightMagenta,
    };
    const levelColor = levelColors[level] || colors.white;
    const coloredLevel = `${levelColor}${level.toUpperCase().padEnd(7)}${colors.reset}`;

    // 컨텍스트 처리 - context가 객체인 경우 메타데이터로 이동
    let contextStr = '';
    let additionalMeta = { ...meta };

    if (typeof context === 'string') {
      contextStr = context;
    } else if (context && typeof context === 'object') {
      // context가 객체인 경우 메타데이터로 병합
      additionalMeta = { ...additionalMeta, ...context };
    }

    const coloredContext = contextStr
      ? `${colors.brightYellow}[${contextStr}]${colors.reset}`
      : '';

    // 메시지는 흰색으로 통일
    const messageStr = typeof message === 'string' ? message : String(message);

    // 기본 로그 형태: [Nest] PID  - YYYY. MM. DD. 오후 HH:MM:SS     LEVEL [Context] Message
    let logLine = `${coloredNest} ${coloredPid} - ${formattedTime}   ${coloredLevel}${coloredContext} ${messageStr}`;

    // 추가 메타데이터가 있으면 JSON 형태로 추가 (회색으로 표시)
    const hasAdditionalMeta = Object.keys(additionalMeta).length > 0;
    if (hasAdditionalMeta) {
      const metaString = JSON.stringify(additionalMeta, null, 2);
      logLine += `\n${colors.gray}${metaString}${colors.reset}`;
    }

    return logLine;
  });
};

// JSON 포맷 옵션 가져오기
const shouldPrettyPrintJson = (): boolean => {
  const envPrettyJson = process.env.LOG_PRETTY_JSON?.toLowerCase();
  return envPrettyJson === 'true';
};

// 파일 로그용 JSON 포맷
const getFileFormat = () => {
  const prettyPrint = shouldPrettyPrintJson();

  if (prettyPrint) {
    return winston.format.combine(
      winston.format.timestamp(),
      winston.format.json({ space: 2 }),
    );
  } else {
    return winston.format.combine(
      winston.format.timestamp(),
      winston.format.json(),
    );
  }
};

// nestlike 콘솔 포맷
const getConsoleFormat = () => {
  return winston.format.combine(
    winston.format.timestamp(),
    createNestLikeFormat(),
  );
};

export const createWinstonConfig = () => ({
  transports: [
    new winston.transports.Console({
      level: getLogLevel(),
      format: getConsoleFormat(),
    }),
    new winston.transports.DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '50m',
      maxFiles: '30d',
      format: getFileFormat(),
    }),
    new winston.transports.DailyRotateFile({
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxSize: '200m',
      maxFiles: '30d',
      level: getFileLogLevel(),
      format: getFileFormat(),
    }),
  ],
});
