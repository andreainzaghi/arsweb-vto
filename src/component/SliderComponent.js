// In SliderComponent.js

import React, { useState, useEffect } from 'react';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import styles from "../asset/css_master/SingleVto.module.css";
import { PRIMARY_COLOR } from '../Utils/constant';

// 1. Add onContinuousChange to the destructured props
function SliderComponent({ 
  handleSelectedIndex, 
  setIsClipped, 
  singleView, 
  brandData, 
  onContinuousChange // <--- ADD THIS PROP
}) {
  const vertexBufferIndex = [10, 168, 6, 197, 195, 5];
  const [visualSliderValue, setVisualSliderValue] = useState(2.0);
  const [currentDiscreteIndex, setCurrentDiscreteIndex] = useState(2);
  const [primaryColor, setPrimaryColor] = useState(PRIMARY_COLOR);

  useEffect(() => {
    if (brandData?.catalogsPageStyle) {
      const color = brandData.catalogsPageStyle.primary_color || 
                    brandData.catalogsPageStyle.primaryColor || 
                    PRIMARY_COLOR;
      setPrimaryColor(color);
    }
  }, [brandData]);

  const handleSmoothSliderUiChange = (continuousValue) => {
    setVisualSliderValue(continuousValue);

    // 2. Call onContinuousChange with the continuousValue
    if (onContinuousChange) {
      onContinuousChange(continuousValue); // <--- CALL THE NEW PROP CALLBACK
    }

    const newDiscreteIndex = Math.round(continuousValue);
    const clampedDiscreteIndex = Math.max(0, Math.min(newDiscreteIndex, vertexBufferIndex.length - 1));

    if (currentDiscreteIndex !== clampedDiscreteIndex) {
      setCurrentDiscreteIndex(clampedDiscreteIndex);
      const indexMesh = vertexBufferIndex[clampedDiscreteIndex];
      // It's good practice to check if handleSelectedIndex exists before calling
      if (handleSelectedIndex) {
        handleSelectedIndex(indexMesh);
      }
    }
  };

  const handleAfterSliderChange = (finalContinuousValue) => {
    const finalDiscreteIndex = Math.round(finalContinuousValue);
    const clampedFinalDiscreteIndex = Math.max(0, Math.min(finalDiscreteIndex, vertexBufferIndex.length - 1));

    setVisualSliderValue(parseFloat(clampedFinalDiscreteIndex)); 
    
    if (currentDiscreteIndex !== clampedFinalDiscreteIndex) {
      setCurrentDiscreteIndex(clampedFinalDiscreteIndex);
      const indexMesh = vertexBufferIndex[clampedFinalDiscreteIndex];
      if (handleSelectedIndex) {
        handleSelectedIndex(indexMesh);
      }
    } else {
      const indexMesh = vertexBufferIndex[clampedFinalDiscreteIndex];
      if (handleSelectedIndex) {
        handleSelectedIndex(indexMesh);
      }
    }
  };
  
  const defaultDiscreteVisualIndex = 2;
  const handleReset = () => {
    setVisualSliderValue(parseFloat(defaultDiscreteVisualIndex));
    setCurrentDiscreteIndex(defaultDiscreteVisualIndex);
    
    // Also call onContinuousChange on reset
    if (onContinuousChange) {
        onContinuousChange(parseFloat(defaultDiscreteVisualIndex)); // <--- CALL ON RESET
    }

    const indexMesh = vertexBufferIndex[defaultDiscreteVisualIndex];
    if (handleSelectedIndex) {
        handleSelectedIndex(indexMesh);
    }
  };

  return (
    <div className={styles["slider-sub-container"]} style={singleView ? { height: "67svh" } : {}}>
      <div className={styles["reset-menu-container"]} onClick={handleReset}>Reset</div>
      <div className={styles["slider-menu-container"]}>
        <Slider
          value={visualSliderValue}
          dots
          vertical={true}
          dotStyle={{ backgroundColor: primaryColor, borderColor: primaryColor, width: 8, height: 8, bottom: -2 }}
          activeDotStyle={{ borderColor: primaryColor }}
          min={0}
          max={vertexBufferIndex.length - 1}
          step={0.01}
          onChange={handleSmoothSliderUiChange}
          onAfterChange={handleAfterSliderChange}
          railStyle={{ backgroundColor: '#cccccc' }}
          trackStyle={{ backgroundColor: primaryColor }}
          handleStyle={{
            borderColor: 'white', 
            height: 20,
            width: 20,
            marginLeft: -5, 
            marginTop: -7, 
            backgroundColor: 'white', 
            opacity: 1,
            boxShadow: '0 0 4px rgba(0,0,0,0.3)',
          }}
          tipFormatter={(value) => `${value.toFixed(2)}`}
        />
      </div>
    </div>
  );
}

export default SliderComponent;