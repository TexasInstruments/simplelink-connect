/*
 * Copyright (c) 2023, Texas Instruments Incorporated
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 *
 * *  Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 *
 * *  Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 *
 * *  Neither the name of Texas Instruments Incorporated nor the names of
 *    its contributors may be used to endorse or promote products derived
 *    from this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO,
 * THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
 * PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR
 * CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
 * EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO,
 * PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS;
 * OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY,
 * WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR
 * OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE,
 * EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

import { View, StyleSheet } from 'react-native';
import { Text } from '../../../components/Themed';
import React from 'react';
import { PeripheralInfo, Service } from 'react-native-ble-manager';
import { useNavigation } from '@react-navigation/native';
import { DeviceScreenNavigationProp } from '../../../../types';
import { TouchableOpacity } from '../../../components/Themed';
import { FontAwesome5, EvilIcons, FontAwesome } from '@expo/vector-icons';
import Layout from '../../../constants/Layout';
import { useState } from 'react';
import { useEffect } from 'react';
import { uuidToIcon, uuidToServiceName, getServiceUuid } from '../../../hooks/uuidToName';
import { useMemo } from 'react';
import TIcon from '../../TIcon';
import Colors from '../../../constants/Colors';

interface Props {
  service: Service;
  peripheralInfo?: PeripheralInfo;
}

const DeviceService: React.FC<Props> = ({ service, peripheralInfo }) => {
  let navigation = useNavigation<DeviceScreenNavigationProp>();

  const [serviceName, setServiceName] = useState<string>('Unknown Service');
  const [icon, setIcon] = useState<{
    type: 'svg' | 'font-awesome' | 'font-awesome-5';
    iconName: string;
  }>({
    type: 'font-awesome-5',
    iconName: 'question',
  });

  const serviceUuid = getServiceUuid(service);

  let characteristicsCount = useMemo(
    () => peripheralInfo?.characteristics?.filter((char) => char.service === serviceUuid).length,
    [serviceUuid]
  );

  let serviceUuidString = serviceUuid;
  if (serviceUuidString.length === 4) {
    serviceUuidString = '0x' + serviceUuidString.toUpperCase();
  }

  useEffect(() => {
    let checkIfServiceNameAvailable = async () => {
      if (!serviceUuid) return;
      let check = await uuidToServiceName({ uuid: serviceUuid, peripheralName: peripheralInfo?.name });
      let checkIcon = await uuidToIcon({ uuid: serviceUuid, peripheralName: peripheralInfo?.name });
      if (check !== undefined) {
        setIcon(checkIcon);
        setServiceName(check);
      }
    };

    checkIfServiceNameAvailable();
  }, [serviceUuid]);
  const IconComponent = () => {
    if (icon.type === 'svg') {
      return <TIcon name={icon.iconName} />;
    } else if (icon.type === 'font-awesome-5') {
      return <FontAwesome5 name={icon.iconName} size={24} color="black" />;
    } else if (icon.type === 'font-awesome') {
      return <FontAwesome name={icon.iconName} size={24} color="black" />;
    } else if (icon.type === 'evilicon') {
      return <EvilIcons name={icon.iconName} size={24} color="black" />;
    }
    return null;
  };
  return (
    <View style={[styles.container]}>
      <View style={{ width: 35 }}>
        <IconComponent />
      </View>
      <View style={{ paddingLeft: 10, flexDirection: 'column', flex: 1 }}>
        <Text style={{ fontWeight: 'bold' }}>{serviceName}</Text>
        <Text numberOfLines={1} ellipsizeMode="middle" style={{ color: Colors.gray, }}>
          {serviceUuidString}
        </Text>
        <Text
          adjustsFontSizeToFit
          allowFontScaling
          numberOfLines={1}
          style={{ color: Colors.gray }}
        >
          {`${characteristicsCount} `}
          characteristics
        </Text>
      </View>
      <View style={{ marginLeft: 'auto' }}>
        <TouchableOpacity
          accessibilityLabel="serviceChevronIcon"
          testID="serviceChevronIcon"
          onPress={() => 
              navigation.navigate('Characteristics', {
                peripheralInfo: peripheralInfo!,
                serviceUuid: serviceUuid,
                icon: {
                  type: icon?.type!,
                  iconName: icon?.iconName!,
                },
                serviceName: serviceName,
            })
            }
        >
          <EvilIcons name="chevron-right" size={40} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 5,
    display: 'flex',
    flexDirection: 'row',
    paddingVertical: 15,
    alignItems: 'center',
    marginHorizontal: 20,
    ...Layout.separators,
  },
});

export default DeviceService;
