import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  home() {
    return {
      status: 'success',
      message: `Server is running...`,
    };
  }
}
